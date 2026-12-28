import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import App from "../../demo/InMemoryApp.jsx";

const file = (n) => ({
  id: `f${n}`,
  name: `file-${n}.png`,
  parent: null,
  kind: "File",
  createdAt: new Date(2026, 0, n).toISOString(),
});
const FILES = Array.from({ length: 12 }, (_, i) => file(i + 1));

beforeEach(() => {
  window.history.replaceState(null, "", "/home");
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

const cards = () =>
  within(screen.getByRole("list", { name: "Recent files" })).getAllByRole("button");

test("Home shows the ten newest files, newest first", () => {
  render(<App authState="signed-in" items={FILES} />);
  expect(cards()).toHaveLength(10);
  expect(cards()[0]).toHaveTextContent("file-12.png");
  expect(cards()[9]).toHaveTextContent("file-3.png");
});

test("a card opens the viewer, and the arrows follow the cards", () => {
  render(<App authState="signed-in" items={FILES} />);
  fireEvent.click(cards()[0]);
  expect(window.location.pathname).toBe("/file/f12");
  fireEvent.keyDown(window, { key: "ArrowRight" });
  expect(window.location.pathname).toBe("/file/f11");
});

test("undated files are still listed, after dated ones", () => {
  render(<App authState="signed-in" items={[{ ...file(1), createdAt: null }, file(2)]} />);
  expect(cards().map((card) => card.title)).toEqual(["file-2.png", "file-1.png"]);
});

test("with no files, folders are offered and open in My Files", () => {
  const folder = { id: "a", name: "Only folder", parent: null, kind: "Folder" };
  render(<App authState="signed-in" items={[folder]} />);
  fireEvent.click(cards()[0]);
  expect(window.location.pathname + window.location.search).toBe("/?folder=a");
});

test("with nothing at all, Home invites adding the first files", () => {
  render(<App authState="signed-in" items={[]} />);
  expect(screen.getByRole("heading", { name: "No Recent Files" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Add your first files" }));
  expect(window.location.pathname).toBe("/");
});

test("a failed load does not claim there are no files", () => {
  render(<App authState="signed-in" items={[]} error="The server could not be reached." />);
  expect(screen.getByRole("alert")).toHaveTextContent("could not be reached");
  expect(screen.queryByRole("button", { name: "Add your first files" })).not.toBeInTheDocument();
});

test("a folder with something in it is drawn closed, an empty one open", () => {
  window.history.replaceState(null, "", "/");
  const folder = (id, name) => ({ id, name, parent: null, kind: "Folder" });
  render(
    <App
      authState="signed-in"
      items={[folder("a", "Full"), folder("b", "Bare"), { ...file(1), parent: "a" }]}
    />,
  );
  const glyph = (name) => screen.getByText(name).closest("tr").querySelector(".type-folder");
  expect(glyph("Full")).toHaveAttribute("data-empty", "false");
  expect(glyph("Bare")).toHaveAttribute("data-empty", "true");
});
