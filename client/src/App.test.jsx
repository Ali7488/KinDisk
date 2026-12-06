import { useState } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App.jsx";
import FileBrowser from "./FileBrowser.jsx";

const FIXTURE_ITEMS = [
  { id: "projects", name: "Projects", parent: null, kind: "Folder", modified: "Today", size: "—" },
  { id: "notes", name: "Notes", parent: "projects", kind: "Folder", modified: "Today", size: "—" },
  {
    id: "text",
    name: "Readme.txt",
    parent: "projects",
    kind: "Text",
    modified: "Today",
    size: "2 KB",
  },
];

beforeEach(() => {
  window.history.replaceState(null, "", "/");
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

test("starts empty without API calls, runtime fixtures or unconnected write controls", () => {
  render(<App />);
  expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  expect(screen.getAllByRole("row")).toHaveLength(1);
  expect(screen.queryByRole("button", { name: "New folder" })).not.toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/mock|demo|sample|preview|fictional/i);
  expect(fetch).not.toHaveBeenCalled();
});

test("renders caller-provided rows and navigates/searches without mutating the data", () => {
  render(<FileBrowser items={FIXTURE_ITEMS} />);
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Projects");
  expect(screen.getByText("Readme.txt")).toBeInTheDocument();
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "NOTE" } });
  expect(screen.queryByText("Readme.txt")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Notes" }));
  expect(search).toHaveValue("");
  fireEvent.click(
    within(screen.getByRole("navigation", { name: "Folder path" })).getByRole("button", {
      name: "My files",
    }),
  );
  expect(screen.getByRole("button", { name: "Projects" })).toBeInTheDocument();
  expect(FIXTURE_ITEMS).toHaveLength(3);
  expect(fetch).not.toHaveBeenCalled();
});

test("creation awaits the callback and caller-owned data refresh", async () => {
  let finish;
  const callback = vi.fn(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  function ConnectedBrowser() {
    const [items, setItems] = useState([]);
    async function createFolder(input) {
      await callback(input);
      setItems([
        {
          id: "new-folder",
          name: input.name,
          parent: input.parentId,
          kind: "Folder",
          modified: "Today",
          size: "—",
        },
      ]);
    }
    return <FileBrowser items={items} onCreateFolder={createFolder} />;
  }
  render(<ConnectedBrowser />);
  fireEvent.click(screen.getByRole("button", { name: "New folder" }));
  fireEvent.change(screen.getByLabelText("Folder name"), { target: { value: "  Documents  " } });
  fireEvent.click(screen.getByRole("button", { name: "Create folder" }));
  expect(callback).toHaveBeenCalledWith({ name: "Documents", parentId: null });
  expect(screen.getByRole("button", { name: "Creating…" })).toBeDisabled();
  expect(screen.queryByRole("button", { name: "Documents" })).not.toBeInTheDocument();
  finish();
  expect(await screen.findByRole("button", { name: "Documents" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "New folder" })).toHaveFocus();
});

test("invalid names and failed creation keep the dialog open without manufacturing rows", async () => {
  const create = vi.fn().mockRejectedValue(new Error("failure"));
  render(<FileBrowser onCreateFolder={create} />);
  fireEvent.click(screen.getByRole("button", { name: "New folder" }));
  fireEvent.click(screen.getByRole("button", { name: "Create folder" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a folder name");
  expect(create).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("Folder name"), { target: { value: "Documents" } });
  fireEvent.click(screen.getByRole("button", { name: "Create folder" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("could not be created");
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  expect(screen.getAllByRole("row")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.getByRole("button", { name: "New folder" })).toHaveFocus();
});

test("direct login has clean labels and an honest unavailable state, never a successful sign-in", () => {
  window.history.replaceState(null, "", "/login");
  render(<App />);
  expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Sign-in is currently unavailable");
  expect(screen.getByLabelText("Username")).toBeDisabled();
  expect(screen.getByLabelText("Password")).toBeDisabled();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
  fireEvent.submit(screen.getByLabelText("Username").closest("form"));
  expect(window.location.pathname).toBe("/login");
  expect(document.body.textContent).not.toMatch(/mock|demo|sample|preview|fictional/i);
  expect(fetch).not.toHaveBeenCalled();
});

test("file navigation and browser history work without implying authentication", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("link", { name: "Sign in" }));
  expect(document.getElementById("login")).toHaveFocus();
  fireEvent.click(screen.getByRole("link", { name: "Back to files" }));
  expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  expect(document.getElementById("files")).toHaveFocus();
  window.history.replaceState(null, "", "/login");
  fireEvent.popState(window);
  expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  expect(document.title).toBe("Sign in · KinDisk");
  expect(fetch).not.toHaveBeenCalled();
});
