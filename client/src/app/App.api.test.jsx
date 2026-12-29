import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import App from "./App.jsx";
import { fakeServer } from "../test/fakeServer.js";

const open = (path = "/") => {
  window.history.replaceState(null, "", path);
  return render(<App authState="signed-in" />, { wrapper: StrictMode });
};
const click = (name, role = "button") => fireEvent.click(screen.getByRole(role, { name }));

beforeEach(() => {
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test.each([
  ["/", ["GET /contents"]],
  ["/home", ["GET /contents"]],
  ["/shared", ["GET /contents"]],
  ["/settings", ["GET /contents"]],
  ["/file/x1", ["GET /contents"]],
  ["/trash", ["GET /contents", "GET /trash"]],
  ["/group-settings", []],
])(
  "%s asks for its own data once, and every page for the storage and user",
  async (path, expected) => {
    const server = fakeServer({ files: [["x1", "a.md"]] });
    open(path);
    await waitFor(() => expect(screen.queryByText(/^Loading/)).not.toBeInTheDocument());
    expect(server.requests.toSorted()).toEqual([...expected, "GET /me", "GET /storage"].toSorted());
  },
);

test("no files are requested before the user is signed in", () => {
  const server = fakeServer();
  render(<App />);
  expect(server.requests).toEqual([]);
});

test("creating a folder saves it and shows the server's list", async () => {
  const server = fakeServer({ folders: [["d1", "Projects"]] });
  open("/?folder=d1");
  await screen.findByRole("heading", { name: "Projects" });
  click("Add");
  expect(screen.getByRole("menuitem", { name: "Create file" })).toBeDisabled();
  click("Create folder", "menuitem");
  fireEvent.change(screen.getByLabelText("Folder name"), { target: { value: "2026" } });
  server.reject["POST /folders"] = "violates check constraint";
  click("Create folder");
  expect(await screen.findByRole("alert")).toHaveTextContent("violates check constraint");
  server.reject = {};
  click("Create folder");
  expect(await screen.findByRole("button", { name: "2026" })).toBeInTheDocument();
  expect(server.changes.at(-1)).toEqual([
    "POST /folders",
    { folder_name: "2026", parent_folder_id: "d1" },
  ]);
  expect(screen.queryByText("Not saved")).not.toBeInTheDocument();
});

test("a refused move to Trash keeps the row and says why", async () => {
  fakeServer({ files: [["x1", "a.md"]], reject: { "POST /files/x1/trash": "File not found" } });
  open();
  fireEvent.keyDown((await screen.findByText("a.md")).closest("tr"), { key: "Delete" });
  click("Yes, move to Trash");
  expect(await screen.findByText("File not found")).toBeInTheDocument();
  expect(screen.getByText("a.md")).toBeInTheDocument();
});

test("Trash lists what the server has, with file sizes, and only offers Restore", async () => {
  const days = (count) => new Date(Date.now() - count * 86400000).toISOString();
  const server = fakeServer({
    folders: [
      ["d1", "Projects"],
      ["d2", "Taxes", null, days(40)],
    ],
    files: [
      ["x1", "plan.pdf", "d1", days(2)],
      ["x2", "lost.pdf", "d9", days(3)],
    ],
  });
  open("/trash");
  const row = await screen.findByRole("row", { name: /plan.pdf/ });
  expect(row).toHaveTextContent("My Files / Projects");
  expect(row).toHaveTextContent("2 days ago");
  expect(row.querySelector(".size-column")).toHaveTextContent("10 B");
  expect(screen.getByRole("row", { name: /lost.pdf/ })).not.toHaveTextContent("My Files");
  const folder = screen.getByRole("row", { name: /Taxes/ });
  expect(folder.querySelector(".size-column")).toHaveTextContent("—");
  expect(screen.queryByText(/deleted forever after/)).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Empty Trash" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Delete plan.pdf forever" })).toBeDisabled();
  const meter = screen.getByRole("region", { name: "Storage" });
  expect(meter).toHaveTextContent("Storage unavailable");
  expect(meter).not.toHaveTextContent("0 B");

  click("Restore plan.pdf");
  await waitFor(() => expect(screen.queryByText("plan.pdf")).not.toBeInTheDocument());
  expect(server.changes).toEqual([["POST /files/x1/restore", undefined]]);
  server.reject["POST /folders/d2/restore"] = "Folder not found";
  click("Restore Taxes");
  expect(await screen.findByRole("alert")).toHaveTextContent("Folder not found");
  await waitFor(() => expect(screen.getByRole("button", { name: "Restore Taxes" })).toBeEnabled());
});

test("the storage and the name come from the server", async () => {
  fakeServer({ storage: { storage_used: 6116750, storage_total: 95e9 } });
  open("/settings");
  const profile = screen.getByRole("region", { name: "Account" });
  expect(profile).not.toHaveTextContent("demo");
  await waitFor(() => expect(profile).toHaveTextContent("Mohannad"));
  expect(profile).toHaveTextContent("6.1 MB of 95 GB");
  expect(screen.getByRole("meter", { name: "Storage used" })).toBeInTheDocument();
  expect(profile).not.toHaveTextContent("Administrator");
});

test("a folder whose parent is in Trash asks for a folder too", async () => {
  const trashed = "2026-12-20T12:00:00Z";
  const server = fakeServer({
    folders: [
      ["d1", "Taxes", null, trashed],
      ["d2", "2026", "d1", trashed],
      ["d3", "Projects"],
    ],
  });
  open("/trash");
  await screen.findByText("2026");
  click("Restore 2026");
  const ask = within(await screen.findByRole("dialog", { name: "Restore 2026" }));
  fireEvent.click(ask.getByRole("radio", { name: "My Files / Projects" }));
  fireEvent.click(ask.getByRole("button", { name: "Restore" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(server.changes).toEqual([
    ["POST /folders/d2/restore", undefined],
    ["POST /folders/d2/restore", { destination_folder_id: "d3" }],
  ]);
});

describe("restoring a file whose folder is in Trash", () => {
  const trashed = "2026-12-20T12:00:00Z";
  const dialog = () => screen.findByRole("dialog", { name: "Restore plan.pdf" });
  async function start() {
    const server = fakeServer({
      folders: [
        ["d1", "Taxes", null, trashed],
        ["d2", "2026", "d1"],
        ["d3", "Projects"],
      ],
      files: [["x1", "plan.pdf", "d2", trashed]],
    });
    open("/trash");
    await screen.findByText("plan.pdf");
    click("Restore plan.pdf");
    return { server, ask: within(await dialog()) };
  }

  test("asks for a folder and restores it there", async () => {
    const { server, ask } = await start();
    expect(ask.getAllByRole("radio").map((radio) => radio.getAttribute("aria-label"))).toEqual([
      "My Files",
      "My Files / Projects",
    ]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(ask.getByRole("button", { name: "Restore" })).toBeDisabled();
    fireEvent.click(ask.getByRole("radio", { name: "My Files / Projects" }));
    fireEvent.click(ask.getByRole("button", { name: "Restore" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.queryByText("plan.pdf")).not.toBeInTheDocument();
    expect(server.changes).toEqual([
      ["POST /files/x1/restore", undefined],
      ["POST /files/x1/restore", { destination_folder_id: "d3" }],
    ]);
  });

  test("the top level is sent as null", async () => {
    const { server, ask } = await start();
    fireEvent.click(ask.getByRole("radio", { name: "My Files" }));
    fireEvent.click(ask.getByRole("button", { name: "Restore" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(server.changes.at(-1)[1]).toEqual({ destination_folder_id: null });
  });

  test("Cancel leaves it in Trash", async () => {
    const { server, ask } = await start();
    fireEvent.click(ask.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("plan.pdf")).toBeInTheDocument();
    expect(server.changes).toHaveLength(1);
  });

  test("a refused folder keeps the dialog open and says why", async () => {
    const { server, ask } = await start();
    server.rows.find((row) => row.id === "d3").trashed_at = trashed;
    fireEvent.click(ask.getByRole("radio", { name: "My Files / Projects" }));
    fireEvent.click(ask.getByRole("button", { name: "Restore" }));
    expect(await ask.findByRole("alert")).toHaveTextContent("Destination folder not found");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

test("a Trash that will not load does not claim to be empty", async () => {
  fakeServer({ reject: { "GET /trash": "Database offline" } });
  open("/trash");
  expect(await screen.findByRole("alert")).toHaveTextContent("Database offline");
  expect(screen.queryByText("Trash is empty")).not.toBeInTheDocument();
});

test("counts stay blank when the files could not be loaded", async () => {
  fakeServer({ reject: { "GET /contents": "Database offline" } });
  open("/settings");
  const account = await screen.findByRole("region", { name: "Account" });
  await waitFor(() => expect(fetch).toHaveBeenCalled());
  expect(within(account).getByText("Files").parentElement).toHaveTextContent("Files—");
});
