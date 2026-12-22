import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import App from "./App.jsx";
import StorageMeter from "./components/StorageMeter.jsx";
import TransferPanel from "./components/TransferPanel.jsx";
import Spinner from "./components/Spinner.jsx";
import NotFound from "./NotFound.jsx";
const ITEMS = [
  { id: "a", name: "Projects", parent: null, kind: "Folder" },
  { id: "b", name: "Elsewhere", parent: null, kind: "Folder" },
  {
    id: "1",
    name: "notes.md",
    parent: "a",
    kind: "File",
    createdAt: "2026-12-01T12:00:00Z",
    sizeBytes: 2000,
  },
  { id: "2", name: "notes.md", parent: "b", kind: "File", createdAt: null, sizeBytes: null },
];
beforeEach(() => {
  window.history.replaceState(null, "", "/");
  vi.stubGlobal("fetch", vi.fn());
  window.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
function add(kind, name) {
  fireEvent.click(screen.getByRole("button", { name: "Add", exact: true }));
  fireEvent.click(screen.getByRole("menuitem", { name: `Create ${kind}` }));
  fireEvent.change(
    screen.getByLabelText(kind === "file" ? "File name (include extension)" : "Folder name"),
    { target: { value: name } },
  );
  fireEvent.click(screen.getByRole("button", { name: `Create ${kind}`, exact: true }));
}
test("default file browser is empty, storage unknown, and fixture controls absent", () => {
  render(<App />);
  expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  expect(screen.getByText("Storage unavailable")).toBeInTheDocument();
  expect(screen.queryByRole("meter")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Transfers")).not.toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/mock|demo|sample|preview|fictional/i);
  expect(fetch).not.toHaveBeenCalled();
});
test.each([
  ["/shared", "Shared"],
  ["/settings", "Settings"],
  ["/admin-settings", "Admin Settings"],
])("route %s is directly reachable", (path, title) => {
  window.history.replaceState(null, "", path);
  render(<App />);
  expect(screen.getByRole("heading", { name: title, level: 1 })).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});
test("sign-in stays unavailable and cannot imply authentication", () => {
  window.history.replaceState(null, "", "/login");
  render(<App />);
  expect(screen.getByLabelText("Username")).toBeDisabled();
  expect(screen.getByLabelText("Password")).toBeDisabled();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
  fireEvent.submit(screen.getByLabelText("Username").closest("form"));
  expect(window.location.pathname).toBe("/login");
  fireEvent.click(screen.getByRole("link", { name: "Back to files" }));
  expect(screen.getByRole("heading", { name: "My files" })).toBeInTheDocument();
});
test("whole-tree search disambiguates paths and clear restores the current folder", () => {
  render(<App items={ITEMS} />);
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "NOTES" } });
  expect(screen.getAllByText("notes.md")).toHaveLength(2);
  expect(screen.getByText("My files / Projects")).toBeInTheDocument();
  expect(screen.getByText("My files / Elsewhere")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(screen.getAllByText("notes.md")).toHaveLength(1);
  expect(search).toHaveFocus();
});
test("named local file and folder creation remains transient and handles validation", async () => {
  render(<App />);
  add("file", "notes");
  expect(screen.getByRole("alert")).toHaveTextContent("extension");
  fireEvent.change(screen.getByLabelText("File name (include extension)"), {
    target: { value: "notes.md" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Create file", exact: true }));
  expect(await screen.findByText("notes.md")).toBeInTheDocument();
  expect(screen.getByText("Not saved")).toBeInTheDocument();
  add("folder", "Documents");
  expect(await screen.findByRole("button", { name: "Documents" })).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});
test("background menu has exactly four requested actions, row menu uses a separate registry", () => {
  render(<App items={ITEMS} />);
  fireEvent.contextMenu(screen.getByRole("region", { name: "My files file area" }), {
    clientX: 100,
    clientY: 100,
  });
  expect(screen.getAllByRole("menuitem").map((el) => el.textContent)).toEqual([
    "Upload file",
    "Upload folder",
    "Create folder",
    "Create file",
  ]);
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  const row = screen.getByRole("button", { name: "Projects" }).closest("tr");
  fireEvent.contextMenu(row);
  const labels = screen.getAllByRole("menuitem").map((el) => el.textContent);
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  fireEvent.click(screen.getByRole("button", { name: "Actions for Projects" }));
  expect(screen.getAllByRole("menuitem").map((el) => el.textContent)).toEqual(labels);
});
test("drop acknowledges selection without reading file bytes or calling fetch", () => {
  render(<App />);
  const file = new File(["content"], "selected.txt");
  file.text = vi.fn();
  file.arrayBuffer = vi.fn();
  const area = screen.getByRole("region", { name: "My files file area" });
  fireEvent.dragEnter(area, { dataTransfer: { types: ["Files"], files: [file] } });
  expect(screen.getByText("Drop files to select")).toBeInTheDocument();
  fireEvent.drop(area, { dataTransfer: { types: ["Files"], files: [file] } });
  expect(screen.getByText("1 file selected. Nothing was uploaded.")).toBeInTheDocument();
  expect(file.text).not.toHaveBeenCalled();
  expect(file.arrayBuffer).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
});
test("selection tray supports clear and Escape independently of transfers", () => {
  render(<App items={ITEMS} />);
  fireEvent.click(screen.getByRole("checkbox", { name: "Select Projects" }));
  expect(screen.getByLabelText("Selection")).toHaveTextContent("1 selected");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByLabelText("Selection")).not.toBeInTheDocument();
});
test("preferences change in memory without altering account or admin data", () => {
  window.history.replaceState(null, "", "/settings");
  render(<App />);
  fireEvent.change(screen.getByLabelText("Theme"), { target: { value: "dark" } });
  expect(document.documentElement.dataset.theme).toBe("dark");
  fireEvent.change(screen.getByLabelText("Clock format"), { target: { value: "12" } });
  fireEvent.change(screen.getByLabelText("Timestamp display"), { target: { value: "exact" } });
  expect(screen.getByRole("status")).toBeInTheDocument();
});
test("loading renders only on supplied state; transfers stay nonmodal and respect unknown totals", () => {
  const { rerender } = render(
    <>
      <Spinner />
      <TransferPanel />
    </>,
  );
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  rerender(
    <>
      <Spinner loading />
      <TransferPanel
        jobs={[
          { id: "1", name: "one", direction: "upload", totalBytes: 100, completedBytes: 30 },
          { id: "2", name: "two", direction: "download", totalBytes: null, completedBytes: null },
        ]}
      />
    </>,
  );
  expect(screen.getByRole("status")).toHaveTextContent("Loading");
  expect(screen.getAllByRole("progressbar")[0]).toHaveAttribute("aria-valuenow", "30");
  expect(screen.getAllByRole("progressbar")[1]).not.toHaveAttribute("aria-valuenow");
  fireEvent.click(screen.getByRole("button", { name: /Transfers/ }));
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
});
test("capacity reports over-quota actual values without overflowing the meter", () => {
  render(<StorageMeter used={130} total={100} />);
  expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
  expect(screen.getByText("30 B over capacity")).toBeInTheDocument();
});
test("not-found waits for supplied auth then replaces history with the appropriate target", () => {
  vi.useFakeTimers();
  const navigate = vi.fn();
  const { rerender } = render(<NotFound navigate={navigate} link={() => {}} authState="pending" />);
  vi.advanceTimersByTime(5000);
  expect(navigate).not.toHaveBeenCalled();
  rerender(<NotFound navigate={navigate} link={() => {}} authState="signed-out" />);
  vi.advanceTimersByTime(2000);
  expect(navigate).toHaveBeenCalledWith("/login", { replace: true });
  rerender(<NotFound navigate={navigate} link={() => {}} authState="signed-in" />);
  vi.advanceTimersByTime(2000);
  expect(navigate).toHaveBeenCalledWith("/", { replace: true });
});
test("a failed load never claims the drive is empty", () => {
  render(<App error="Request failed (HTTP 500)." />);
  expect(screen.getByRole("alert")).toHaveTextContent("HTTP 500");
  expect(screen.getByText("Files unavailable")).toBeInTheDocument();
  expect(screen.queryByText("Nothing here yet")).not.toBeInTheDocument();
  expect(screen.queryByText("0 items")).not.toBeInTheDocument();
});
test("an unknown folder waits for loading, then blocks creating inside it", () => {
  window.history.replaceState(null, "", "/?folder=missing");
  const { rerender } = render(<App loading />);
  expect(screen.queryByText("Folder unavailable")).not.toBeInTheDocument();
  rerender(<App items={ITEMS} />);
  expect(screen.getByRole("heading", { name: "Folder unavailable", level: 1 })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Add", exact: true })).not.toBeInTheDocument();
});
test("the Shared page has its own loading state and search paths", () => {
  window.history.replaceState(null, "", "/shared?q=notes");
  render(<App loading sharedItems={ITEMS} />);
  expect(screen.queryByText("Loading files")).not.toBeInTheDocument();
  expect(screen.getByText("Shared / Projects")).toBeInTheDocument();
});
test("the selection count drops items that a refresh removed", () => {
  const { rerender } = render(<App items={ITEMS} />);
  fireEvent.click(screen.getByRole("checkbox", { name: "Select Projects" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Select Elsewhere" }));
  rerender(<App items={ITEMS.filter((item) => item.id !== "a")} />);
  expect(screen.getByLabelText("Selection")).toHaveTextContent("1 selected");
});
