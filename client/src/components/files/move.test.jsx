import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import App from "../../app/App.jsx";
import { fakeServer } from "../../test/fakeServer.js";

let server;
beforeEach(() => {
  window.scrollTo = vi.fn();
  server = fakeServer({
    folders: [
      ["d1", "Projects"],
      ["d2", "2026", "d1"],
      ["d3", "Drafts", "d2"],
    ],
    files: [
      ["x1", "notes.md"],
      ["x2", "plan.pdf", "d2"],
    ],
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function open(path, name) {
  window.history.replaceState(null, "", path);
  render(<App authState="signed-in" />);
  await screen.findByText(name);
}
const row = (name) => screen.getByRole("checkbox", { name: `Select ${name}` }).closest("tr");
const crumb = (name) =>
  within(screen.getByRole("navigation", { name: "Folder path" })).getByText(name);
const area = () => screen.getByRole("region", { name: "My Files file area" });

function transfer(types = [], files = []) {
  const data = {};
  return {
    files,
    effectAllowed: "all",
    dropEffect: "none",
    get types() {
      return [...types, ...Object.keys(data)];
    },
    setData: (type, value) => (data[type] = value),
    getData: (type) => data[type] ?? "",
  };
}
function drag(name) {
  const dataTransfer = transfer();
  fireEvent.dragStart(row(name), { dataTransfer });
  return dataTransfer;
}
// As in a browser, a drop only happens where dragover was cancelled.
function dropOn(target, dataTransfer) {
  fireEvent.dragEnter(target, { dataTransfer });
  const over = createEvent.dragOver(target, { dataTransfer });
  fireEvent(target, over);
  if (over.defaultPrevented) fireEvent.drop(target, { dataTransfer });
  return over.defaultPrevented;
}

test("dropping a file on a folder moves it there", async () => {
  await open("/", "notes.md");
  const dataTransfer = drag("notes.md");
  expect(row("Projects")).toHaveClass("is-drop-target");
  expect(dropOn(row("Projects"), dataTransfer)).toBe(true);
  expect(row("Projects")).not.toHaveClass("is-drop-target");
  await waitFor(() => expect(screen.queryByText("notes.md")).not.toBeInTheDocument());
  expect(server.changes).toEqual([["PATCH /files/x1/folder", { folder_id: "d1" }]]);
  expect(screen.getByText("Moved notes.md to Projects.")).toBeInTheDocument();
});

test("dropping on a breadcrumb moves the file up, and My Files sends null", async () => {
  await open("/?folder=d2", "plan.pdf");
  let dataTransfer = drag("plan.pdf");
  expect(crumb("Projects")).toHaveClass("is-drop-target");
  expect(dropOn(crumb("Projects"), dataTransfer)).toBe(true);
  await waitFor(() => expect(server.changes).toHaveLength(1));
  expect(server.changes[0]).toEqual(["PATCH /files/x2/folder", { folder_id: "d1" }]);
  await waitFor(() => expect(screen.queryByText("plan.pdf")).not.toBeInTheDocument());

  server.rows.find((item) => item.id === "x2").parent = "d2";
  cleanup();
  await open("/?folder=d2", "plan.pdf");
  dataTransfer = drag("plan.pdf");
  expect(dropOn(crumb("My Files"), dataTransfer)).toBe(true);
  await waitFor(() => expect(server.changes).toHaveLength(2));
  expect(server.changes[1]).toEqual(["PATCH /files/x2/folder", { folder_id: null }]);
  expect(await screen.findByText("Moved plan.pdf to My Files.")).toBeInTheDocument();
});

test("the current folder is not a target", async () => {
  await open("/?folder=d2", "plan.pdf");
  const dataTransfer = drag("plan.pdf");
  expect(crumb("2026")).not.toHaveClass("is-drop-target");
  expect(dropOn(crumb("2026"), dataTransfer)).toBe(false);
  expect(dropOn(area(), dataTransfer)).toBe(false);
  expect(server.changes).toEqual([]);
});

test("a drag that ends without a drop clears the targets", async () => {
  await open("/", "notes.md");
  const dataTransfer = drag("notes.md");
  expect(row("Projects")).toHaveClass("is-drop-target");
  fireEvent.dragEnd(row("notes.md"), { dataTransfer });
  expect(row("Projects")).not.toHaveClass("is-drop-target");
  expect(server.changes).toEqual([]);
});

test("in search results, the folder a file is already in is not a target", async () => {
  server.rows.find((item) => item.id === "x1").parent = "d1";
  await open("/?q=o", "notes.md");
  const dataTransfer = drag("notes.md");
  expect(row("Projects")).not.toHaveClass("is-drop-target");
  expect(dropOn(row("Projects"), dataTransfer)).toBe(false);
  expect(server.changes).toEqual([]);
});

test("folders cannot be dragged, and files are not targets", async () => {
  await open("/?folder=d2", "plan.pdf");
  expect(row("Drafts")).not.toHaveAttribute("draggable", "true");
  expect(row("plan.pdf")).toHaveAttribute("draggable", "true");
  const dataTransfer = drag("plan.pdf");
  expect(row("plan.pdf")).not.toHaveClass("is-drop-target");
  expect(dropOn(row("plan.pdf"), dataTransfer)).toBe(false);
});

// jsdom has no DragEvent, so relatedTarget has to be added by hand.
function leave(target, dataTransfer, relatedTarget) {
  const event = createEvent.dragLeave(target, { dataTransfer });
  Object.defineProperty(event, "relatedTarget", { value: relatedTarget });
  fireEvent(target, event);
}
test("only the hovered target is marked, and leaving it clears the mark", async () => {
  await open("/", "notes.md");
  const dataTransfer = drag("notes.md");
  fireEvent.dragOver(row("Projects"), { dataTransfer });
  expect(row("Projects")).toHaveClass("is-drop-over");
  expect(dataTransfer.dropEffect).toBe("move");
  leave(row("Projects"), dataTransfer, row("Projects").firstChild);
  expect(row("Projects")).toHaveClass("is-drop-over");
  leave(row("Projects"), dataTransfer, row("notes.md"));
  expect(row("Projects")).not.toHaveClass("is-drop-over");
});

test("dragging a row does not open the upload drop zone", async () => {
  await open("/", "notes.md");
  const dataTransfer = drag("notes.md");
  fireEvent.dragEnter(row("Projects"), { dataTransfer });
  fireEvent.dragOver(row("Projects"), { dataTransfer });
  expect(screen.queryByText("Drop files to select")).not.toBeInTheDocument();
  fireEvent.drop(area(), { dataTransfer });
  expect(screen.queryByText(/Nothing was uploaded/)).not.toBeInTheDocument();
});

test("a file from the desktop still reaches the upload zone when dropped on a folder", async () => {
  await open("/", "notes.md");
  // A drag whose row disappeared never gets its dragend, so this must not depend on one.
  drag("notes.md");
  const desktop = transfer(["Files"], [new File(["x"], "new.txt")]);
  fireEvent.dragEnter(row("Projects"), { dataTransfer: desktop });
  expect(screen.getByText("Drop files to select")).toBeInTheDocument();
  expect(dropOn(row("Projects"), desktop)).toBe(true);
  expect(screen.getByText("1 file selected. Nothing was uploaded.")).toBeInTheDocument();
  expect(server.changes).toEqual([]);
});

test("a row cannot be dragged while it is being renamed", async () => {
  await open("/", "notes.md");
  fireEvent.keyDown(row("notes.md"), { key: "F2" });
  expect(row("notes.md")).not.toHaveAttribute("draggable", "true");
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
  expect(row("notes.md")).toHaveAttribute("draggable", "true");
});

test("a refused move keeps the file and says why", async () => {
  server.reject["PATCH /files/x1/folder"] = "File not found";
  await open("/", "notes.md");
  dropOn(row("Projects"), drag("notes.md"));
  expect(await screen.findByText("File not found")).toBeInTheDocument();
  expect(screen.getByText("notes.md")).toBeInTheDocument();
});
