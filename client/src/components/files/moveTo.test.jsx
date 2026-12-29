import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "../../app/App.jsx";
import { fakeServer } from "../../test/fakeServer.js";

let server;
beforeEach(() => {
  window.scrollTo = vi.fn();
  server = fakeServer({
    folders: [
      ["d4", "Work"],
      ["d1", "Projects"],
      ["d2", "2026", "d1"],
      ["d5", "Old", null, "2026-01-01T00:00:00Z"],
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
const dialog = () => screen.getByRole("dialog", { name: /^Move / });
const folder = (path) => within(dialog()).getByRole("radio", { name: path });
const button = (name) => within(dialog()).getByRole("button", { name });
function moveTo(name) {
  fireEvent.contextMenu(row(name));
  fireEvent.click(screen.getByRole("menuitem", { name: "Move to…" }));
}

test("Move to lists the folders as a tree, without trashed ones", async () => {
  await open("/", "notes.md");
  moveTo("notes.md");
  const names = within(dialog())
    .getAllByRole("radio")
    .map((radio) => radio.getAttribute("aria-label"));
  expect(names).toEqual([
    "My Files",
    "My Files / Projects",
    "My Files / Projects / 2026",
    "My Files / Work",
  ]);
});

test("choosing a folder moves the file there", async () => {
  await open("/", "notes.md");
  moveTo("notes.md");
  expect(button("Move")).toBeDisabled();
  fireEvent.click(folder("My Files / Projects / 2026"));
  fireEvent.click(button("Move"));
  expect(await screen.findByText("Moved notes.md to 2026.")).toBeInTheDocument();
  expect(server.changes).toEqual([["PATCH /files/x1/folder", { folder_id: "d2" }]]);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.queryByText("notes.md")).not.toBeInTheDocument();
  await waitFor(() => expect(document.getElementById("page-content")).toHaveFocus());
});

test("My Files sends null, and the current folder cannot be chosen", async () => {
  await open("/?folder=d2", "plan.pdf");
  moveTo("plan.pdf");
  expect(folder("My Files / Projects / 2026")).toBeDisabled();
  expect(folder("My Files")).toHaveFocus();
  fireEvent.click(folder("My Files"));
  fireEvent.click(button("Move"));
  await waitFor(() =>
    expect(server.changes).toEqual([["PATCH /files/x2/folder", { folder_id: null }]]),
  );
});

test("a refused move keeps the dialog open and says why", async () => {
  server.reject["PATCH /files/x1/folder"] = "File not found";
  await open("/", "notes.md");
  moveTo("notes.md");
  fireEvent.click(folder("My Files / Work"));
  fireEvent.click(button("Move"));
  expect(await within(dialog()).findByRole("alert")).toHaveTextContent("File not found");
  expect(folder("My Files / Work")).toBeChecked();
  fireEvent.click(folder("My Files / Projects"));
  expect(within(dialog()).queryByRole("alert")).not.toBeInTheDocument();
});

test("Cancel sends nothing and returns to the row", async () => {
  await open("/", "notes.md");
  row("notes.md").focus();
  moveTo("notes.md");
  fireEvent.click(folder("My Files / Work"));
  fireEvent.click(button("Cancel"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await waitFor(() => expect(row("notes.md")).toHaveFocus());
  expect(server.changes).toEqual([]);
});

test("a folder moves too, but not into itself or a folder inside it", async () => {
  await open("/", "notes.md");
  moveTo("Projects");
  const names = within(dialog())
    .getAllByRole("radio")
    .map((radio) => radio.getAttribute("aria-label"));
  expect(names).toEqual(["My Files", "My Files / Work"]);
  expect(folder("My Files")).toBeDisabled();
  fireEvent.click(folder("My Files / Work"));
  fireEvent.click(button("Move"));
  expect(await screen.findByText("Moved Projects to Work.")).toBeInTheDocument();
  expect(server.changes).toEqual([["PATCH /folders/d1/parent", { parent_folder_id: "d4" }]]);
});

test("with no folders there is nowhere to move to", async () => {
  server.rows.splice(0, server.rows.length, ...server.rows.filter((item) => item.id === "x1"));
  await open("/", "notes.md");
  moveTo("notes.md");
  expect(within(dialog()).getByText("There are no other folders yet.")).toBeInTheDocument();
  expect(within(dialog()).queryByRole("radio")).not.toBeInTheDocument();
  expect(button("Cancel")).toHaveFocus();
});
