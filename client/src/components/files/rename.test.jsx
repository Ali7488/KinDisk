import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "../../app/App.jsx";
import { fakeServer } from "../../test/fakeServer.js";

let server;
beforeEach(() => {
  window.history.replaceState(null, "", "/");
  window.scrollTo = vi.fn();
  server = fakeServer({
    folders: [["d1", "Projects"]],
    files: [
      ["x1", "notes.md"],
      ["x2", "plan.pdf"],
    ],
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const row = (name) => screen.getByRole("checkbox", { name: `Select ${name}` }).closest("tr");
const box = () => screen.queryByRole("textbox", { name: /^New name for/ });
const key = (name) => fireEvent.keyDown(box(), { key: name });
const type = (value) => fireEvent.change(box(), { target: { value } });
async function start(name) {
  render(<App authState="signed-in" />);
  await screen.findByText("notes.md");
  row(name).focus();
  fireEvent.keyDown(row(name), { key: "F2" });
}

test("Rename in the row menu turns the name into a text box, without a dialog", async () => {
  render(<App authState="signed-in" />);
  await screen.findByText("notes.md");
  fireEvent.click(screen.getByRole("button", { name: "Actions for notes.md" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
  expect(box()).toHaveFocus();
  expect(box()).toHaveValue("notes.md");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("F2 selects the name without its extension; Enter saves and returns to the row", async () => {
  await start("notes.md");
  expect([box().selectionStart, box().selectionEnd]).toEqual([0, 5]);
  type("  ideas.md ");
  key("Enter");
  expect(await screen.findByText("ideas.md")).toBeInTheDocument();
  await waitFor(() => expect(box()).not.toBeInTheDocument());
  expect(server.changes).toEqual([["PATCH /files/x1", { file_name: "ideas.md" }]]);
  expect(row("ideas.md")).toHaveFocus();
});

test("a folder is renamed through the folder route", async () => {
  await start("Projects");
  expect(box().selectionEnd).toBe("Projects".length);
  type("Work v2.0");
  key("Enter");
  expect(await screen.findByText("Work v2.0")).toBeInTheDocument();
  expect(server.changes).toEqual([["PATCH /folders/d1", { folder_name: "Work v2.0" }]]);
});

test("clicking away saves once", async () => {
  await start("notes.md");
  type("ideas.md");
  act(() => screen.getByRole("searchbox").focus());
  expect(await screen.findByText("ideas.md")).toBeInTheDocument();
  await waitFor(() => expect(box()).not.toBeInTheDocument());
  expect(server.changes).toHaveLength(1);
  expect(screen.getByRole("searchbox")).toHaveFocus();
});

test("switching to another window does not save", async () => {
  await start("notes.md");
  type("ideas.md");
  fireEvent.blur(box());
  expect(box()).toHaveValue("ideas.md");
  expect(server.changes).toEqual([]);
});

test("Escape cancels without a request and leaves the selection alone", async () => {
  render(<App authState="signed-in" />);
  await screen.findByText("notes.md");
  fireEvent.click(row("notes.md"), { detail: 1 });
  fireEvent.keyDown(row("notes.md"), { key: "F2" });
  type("ideas.md");
  key("Escape");
  expect(box()).not.toBeInTheDocument();
  expect(screen.getByText("notes.md")).toBeInTheDocument();
  expect(row("notes.md")).toHaveClass("is-selected");
  expect(row("notes.md")).toHaveFocus();
  expect(server.changes).toEqual([]);
});

test.each(["notes.md", " notes.md "])("the unchanged name %j sends no request", async (value) => {
  await start("notes.md");
  type(value);
  key("Enter");
  expect(box()).not.toBeInTheDocument();
  expect(server.changes).toEqual([]);
});

test("an invalid name keeps the box open with the reason", async () => {
  await start("notes.md");
  type("a/b.md");
  key("Enter");
  expect(screen.getByRole("alert")).toHaveTextContent("without slashes");
  expect(box()).toHaveValue("a/b.md");
  expect(box()).toHaveAttribute("aria-invalid", "true");
  type("ideas");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  act(() => screen.getByRole("searchbox").focus());
  expect(screen.getByRole("alert")).toHaveTextContent("file extension");
  expect(server.changes).toEqual([]);
});

test("a rejected name keeps the box open with the server's message, and can be retried", async () => {
  server.reject["PATCH /files/x1"] = "That name is taken";
  await start("notes.md");
  type("plan.pdf");
  key("Enter");
  expect(await screen.findByRole("alert")).toHaveTextContent("That name is taken");
  expect(box()).toHaveValue("plan.pdf");
  server.reject = {};
  key("Enter");
  await waitFor(() => expect(box()).not.toBeInTheDocument());
  expect(server.changes).toHaveLength(2);
});

test("a rejection that arrives after leaving the folder is still reported", async () => {
  server.reject["PATCH /files/x1"] = "That name is taken";
  await start("notes.md");
  type("ideas.md");
  act(() => screen.getByRole("button", { name: "Projects" }).focus());
  fireEvent.doubleClick(row("Projects"));
  expect(box()).not.toBeInTheDocument();
  expect(await screen.findByText(/That name is taken/)).toHaveTextContent("notes.md");
});

test("keys typed in the box do not act on the row", async () => {
  await start("notes.md");
  key("Delete");
  key(" ");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(row("notes.md")).not.toHaveClass("is-selected");
  fireEvent.doubleClick(box());
  expect(window.location.pathname).toBe("/");
});

test("shared items cannot be renamed", async () => {
  cleanup();
  const { default: InMemoryApp } = await import("../../demo/InMemoryApp.jsx");
  window.history.replaceState(null, "", "/?q=trip");
  const shared = [{ id: "s", name: "trip.md", parent: null, kind: "File" }];
  render(<InMemoryApp authState="signed-in" sharedItems={shared} />);
  fireEvent.keyDown(row("trip.md"), { key: "F2" });
  expect(box()).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Actions for trip.md" }));
  expect(screen.queryByRole("menuitem", { name: "Rename" })).not.toBeInTheDocument();
});
