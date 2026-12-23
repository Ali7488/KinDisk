import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "../../app/App.jsx";

const file = (id, name, extra) => ({
  id,
  name,
  parent: null,
  kind: "File",
  url: `/samples/${name}`,
  ...extra,
});
const ITEMS = [
  { id: "f", name: "Folder", parent: null, kind: "Folder" },
  file("c", "clip.mp4"),
  file("a", "art.png"),
  file("s", "song.mp3"),
  file("d", "doc.docx"),
  file("n", "none.png", { url: undefined }),
];
const open = (name) => fireEvent.doubleClick(screen.getByText(name).closest("tr"));
const viewer = () => screen.queryByRole("dialog");
const key = (name) => fireEvent.keyDown(window, { key: name });
const show = (props) => render(<App authState="signed-in" items={ITEMS} {...props} />);
const body = (text) => ({
  ok: true,
  text: async () => text,
  arrayBuffer: async () => new TextEncoder().encode(text).buffer,
});

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  window.scrollTo = vi.fn();
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("double-click opens a file at /file/:id; Escape and Back both close it", async () => {
  show();
  open("art.png");
  expect(window.location.pathname).toBe("/file/a");
  expect(screen.getByRole("img", { name: "art.png" })).toHaveAttribute("src", "/samples/art.png");
  expect(document.title).toBe("art.png · KinDisk");
  key("Escape");
  await waitFor(() => expect(viewer()).not.toBeInTheDocument());
  expect(window.location.pathname).toBe("/");
  open("art.png");
  window.history.back();
  await waitFor(() => expect(viewer()).not.toBeInTheDocument());
  expect(fetch).not.toHaveBeenCalled();
});

test("arrow keys follow the visible order, skip folders and stop at the ends", async () => {
  show();
  fireEvent.click(screen.getByRole("button", { name: "Name" }));
  open("art.png");
  key("ArrowLeft");
  expect(window.location.pathname).toBe("/file/a");
  key("ArrowRight");
  expect(window.location.pathname).toBe("/file/c");
  expect(viewer().querySelector("video")).toHaveAttribute("src", "/samples/clip.mp4");
  fireEvent.click(screen.getByRole("button", { name: "Next file" }));
  expect(window.location.pathname).toBe("/file/d");
  // Moving replaces the entry, so one Back returns to the list, still sorted.
  window.history.back();
  await waitFor(() => expect(viewer()).not.toBeInTheDocument());
  expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
});

test("an unsupported file offers Download and Back", async () => {
  show();
  open("doc.docx");
  expect(viewer()).toHaveTextContent(
    "This file type is not supported by the viewer, download it to view the file",
  );
  const link = screen.getByRole("link", { name: "Download" });
  expect(link).toHaveAttribute("href", "/samples/doc.docx");
  expect(link).toHaveAttribute("download", "doc.docx");
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  await waitFor(() => expect(viewer()).not.toBeInTheDocument());
  expect(window.location.pathname).toBe("/");
});

test("with nowhere to download from, the button is disabled", () => {
  show();
  open("none.png");
  expect(screen.getByRole("button", { name: "Download" })).toBeDisabled();
});

test("a picture or player that fails to load falls back", () => {
  show();
  open("song.mp3");
  fireEvent.error(viewer().querySelector("audio"));
  expect(viewer()).toHaveTextContent("not supported by the viewer");
});

test.each(["page.html", "drawing.svg", "notes.txt"])(
  "%s is shown as text, never as markup",
  async (name) => {
    const source = '<svg onload="x()"><script>x()</script></svg>';
    fetch.mockResolvedValue(body(source));
    show({ items: [file("t", name)] });
    open(name);
    await waitFor(() => expect(viewer().querySelector("pre")).toHaveTextContent(source));
    expect(viewer().querySelector("pre script, iframe, object, img")).toBeNull();
  },
);

test("a PDF is framed only when its bytes really are a PDF", async () => {
  vi.stubGlobal("navigator", { pdfViewerEnabled: true });
  URL.createObjectURL = vi.fn(() => "blob:pdf");
  URL.revokeObjectURL = vi.fn();
  fetch.mockResolvedValueOnce(body("%PDF-1.4 ...")).mockResolvedValueOnce(body("<html></html>"));
  show({ items: [file("1", "real.pdf"), file("2", "fake.pdf")] });
  open("real.pdf");
  await waitFor(() => expect(viewer().querySelector("iframe")).toHaveAttribute("src", "blob:pdf"));
  expect(URL.createObjectURL.mock.calls[0][0].type).toBe("application/pdf");
  key("ArrowRight");
  await waitFor(() => expect(viewer()).toHaveTextContent("not supported by the viewer"));
  expect(viewer().querySelector("iframe")).toBeNull();
});

test("a direct link opens the file, and closing lands in its folder", async () => {
  window.history.replaceState(null, "", "/file/x");
  show({ items: [ITEMS[0], file("x", "inside.png", { parent: "f" })] });
  expect(screen.getByRole("img", { name: "inside.png" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(window.location.pathname + window.location.search).toBe("/?folder=f");
});

test("an unknown file says so, and signed-out visitors are sent to sign in", () => {
  window.history.replaceState(null, "", "/file/missing");
  const { rerender } = show();
  expect(viewer()).toHaveTextContent("This file is not available");
  rerender(<App authState="signed-out" items={ITEMS} />);
  expect(window.location.pathname).toBe("/login");
});

test("on touch screens a tap opens", () => {
  vi.stubGlobal("matchMedia", (query) => ({
    matches: query === "(hover: none)",
    addEventListener() {},
    removeEventListener() {},
  }));
  show();
  fireEvent.click(screen.getByText("art.png"), { detail: 1 });
  expect(window.location.pathname).toBe("/file/a");
});
