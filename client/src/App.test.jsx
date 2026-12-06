import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App.jsx";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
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
});

function createFolder(name) {
  fireEvent.click(screen.getByRole("button", { name: "New folder" }));
  fireEvent.change(screen.getByLabelText("Folder name"), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Create folder" }));
}

test("starts empty without fetching the API or loading sample items", () => {
  render(<App />);
  expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  expect(screen.queryByText("Getting started.pdf")).not.toBeInTheDocument();
  expect(screen.getAllByRole("row")).toHaveLength(1);
  expect(fetch).not.toHaveBeenCalled();
});

test("creates and navigates folders, including duplicate names, entirely in memory", () => {
  render(<App />);
  createFolder("  Projects  ");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "New folder" })).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Projects");
  createFolder("Notes");
  createFolder("Notes");
  expect(screen.getAllByRole("button", { name: "Notes" })).toHaveLength(2);
  fireEvent.click(
    within(screen.getByRole("navigation", { name: "Folder path" })).getByRole("button", {
      name: "My files",
    }),
  );
  expect(screen.queryByRole("button", { name: "Notes" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Projects" })).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

test("validates blank folder names and cancels without creating a row", () => {
  render(<App />);
  createFolder("   ");
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a folder name");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.getByRole("button", { name: "New folder" })).toHaveFocus();
  expect(screen.getAllByRole("row")).toHaveLength(1);
});

test("filters within a folder and resets the filter when navigating", () => {
  render(<App />);
  createFolder("Projects");
  createFolder("Notes");
  const search = screen.getByRole("searchbox", { name: "Find in this folder" });
  fireEvent.change(search, { target: { value: "PROJECT" } });
  expect(screen.queryByRole("button", { name: "Notes" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  expect(search).toHaveValue("");
  fireEvent.change(search, { target: { value: "missing" } });
  expect(screen.getByText("No matching items")).toBeInTheDocument();
});

test("sample layout is explicit opt-in and leaving it returns to an empty mock", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Show sample layout" }));
  expect(screen.getByText("Sample layout · fictional items")).toBeInTheDocument();
  expect(screen.getByText("Getting started.pdf")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  expect(screen.getByText("Project notes.txt")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Leave sample layout" }));
  expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});

test("remounting starts over instead of persisting folders", () => {
  const { unmount } = render(<App />);
  createFolder("Temporary");
  unmount();
  render(<App />);
  expect(screen.queryByRole("button", { name: "Temporary" })).not.toBeInTheDocument();
});
