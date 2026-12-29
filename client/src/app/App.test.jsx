import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import App from "../demo/InMemoryApp.jsx";
import StorageMeter from "../components/storage/StorageMeter.jsx";
import TransferPanel from "../components/transfers/TransferPanel.jsx";
import Spinner from "../components/feedback/Spinner.jsx";
import NotFound from "../pages/NotFound/NotFound.jsx";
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
  render(<App authState="signed-in" />);
  expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  expect(screen.getByText("Storage unavailable")).toBeInTheDocument();
  expect(screen.queryByRole("meter")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Transfers")).not.toBeInTheDocument();
  expect(document.body.textContent).not.toMatch(/mock|demo|sample|preview|fictional/i);
  expect(fetch).not.toHaveBeenCalled();
});
test.each([
  ["/shared", "Shared"],
  ["/settings", "Account Settings"],
  ["/group-settings", "Group Settings"],
])("route %s is directly reachable", (path, title) => {
  window.history.replaceState(null, "", path);
  render(<App authState="signed-in" />);
  expect(screen.getByRole("heading", { name: title, level: 1 })).toBeInTheDocument();
  expect(document.title).toBe(`${title} · KinDisk`);
  expect(fetch).not.toHaveBeenCalled();
});
test("the old admin settings address is not found", () => {
  window.history.replaceState(null, "", "/admin-settings");
  render(<App authState="signed-in" />);
  expect(document.title).toBe("Page not found · KinDisk");
});
test("sign-in stays unavailable and cannot imply authentication", () => {
  window.history.replaceState(null, "", "/login");
  render(<App authState="signed-in" />);
  expect(screen.getByLabelText("Username")).toBeDisabled();
  expect(screen.getByLabelText("Password")).toBeDisabled();
  expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
  fireEvent.submit(screen.getByLabelText("Username").closest("form"));
  expect(window.location.pathname).toBe("/login");
  fireEvent.click(screen.getByRole("link", { name: "Back to files" }));
  expect(screen.getByRole("heading", { name: "My Files" })).toBeInTheDocument();
});
test("whole-tree search disambiguates paths and clear restores the current folder", () => {
  render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "NOTES" } });
  expect(screen.getAllByText("notes.md")).toHaveLength(2);
  expect(screen.getByText("My Files / Projects")).toBeInTheDocument();
  expect(screen.getByText("My Files / Elsewhere")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(screen.getAllByText("notes.md")).toHaveLength(1);
  expect(search).toHaveFocus();
});
test("named local file and folder creation remains transient and handles validation", async () => {
  render(<App authState="signed-in" />);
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
  render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.contextMenu(screen.getByRole("region", { name: "My Files file area" }), {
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
  render(<App authState="signed-in" />);
  const file = new File(["content"], "selected.txt");
  file.text = vi.fn();
  file.arrayBuffer = vi.fn();
  const area = screen.getByRole("region", { name: "My Files file area" });
  fireEvent.dragEnter(area, { dataTransfer: { types: ["Files"], files: [file] } });
  expect(screen.getByText("Drop files to select")).toBeInTheDocument();
  fireEvent.drop(area, { dataTransfer: { types: ["Files"], files: [file] } });
  expect(screen.getByText("1 file selected. Nothing was uploaded.")).toBeInTheDocument();
  expect(file.text).not.toHaveBeenCalled();
  expect(file.arrayBuffer).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
});
test("selection tray supports clear and Escape independently of transfers", () => {
  render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.click(screen.getByRole("button", { name: "Select" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Select Projects" }));
  expect(screen.getByLabelText("Selection")).toHaveTextContent("1 selected");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByLabelText("Selection")).not.toBeInTheDocument();
});
test("preferences are kept after a refresh", () => {
  window.history.replaceState(null, "", "/settings");
  render(<App authState="signed-in" />);
  fireEvent.change(screen.getByLabelText("Theme"), { target: { value: "dark" } });
  expect(document.documentElement.dataset.theme).toBe("dark");
  fireEvent.change(screen.getByLabelText("Clock format"), { target: { value: "12" } });
  fireEvent.change(screen.getByLabelText("Timestamp display"), { target: { value: "exact" } });
  cleanup();
  render(<App authState="signed-in" />);
  expect(screen.getByLabelText("Theme")).toHaveValue("dark");
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(screen.getByLabelText("Clock format")).toHaveValue("12");
  expect(screen.getByLabelText("Timestamp display")).toHaveValue("exact");
});
test("broken saved preferences fall back to the defaults", () => {
  localStorage.setItem("kindisk-preferences", "{oops");
  window.history.replaceState(null, "", "/settings");
  render(<App authState="signed-in" />);
  expect(screen.getByLabelText("Theme")).toHaveValue("system");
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
  render(<App authState="signed-in" error="Request failed (HTTP 500)." />);
  expect(screen.getByRole("alert")).toHaveTextContent("HTTP 500");
  expect(screen.getByText("Files unavailable")).toBeInTheDocument();
  expect(screen.queryByText("Nothing here yet")).not.toBeInTheDocument();
  expect(screen.queryByText("0 items")).not.toBeInTheDocument();
});
test("an unknown folder waits for loading, then blocks creating inside it", () => {
  window.history.replaceState(null, "", "/?folder=missing");
  const { rerender } = render(<App authState="signed-in" loading />);
  expect(screen.queryByText("Folder unavailable")).not.toBeInTheDocument();
  rerender(<App authState="signed-in" items={ITEMS} />);
  expect(screen.getByRole("heading", { name: "Folder unavailable", level: 1 })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Add", exact: true })).not.toBeInTheDocument();
});
test("the Shared page has its own loading state and search paths", () => {
  window.history.replaceState(null, "", "/shared?q=notes");
  render(<App authState="signed-in" loading sharedItems={ITEMS} />);
  expect(screen.queryByText("Loading files")).not.toBeInTheDocument();
  expect(screen.getByText("Shared / Projects")).toBeInTheDocument();
});
test("the selection count drops items that a refresh removed", () => {
  const { rerender } = render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.click(screen.getByRole("button", { name: "Select" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Select Projects" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Select Elsewhere" }));
  rerender(<App authState="signed-in" items={ITEMS.filter((item) => item.id !== "a")} />);
  expect(screen.getByLabelText("Selection")).toHaveTextContent("1 selected");
});
test("the sidebar toggle sits beside the brand and collapses and expands", () => {
  const { container } = render(<App authState="signed-in" />);
  const toggle = screen.getByRole("button", { name: "Collapse sidebar" });
  expect(toggle.closest(".rail-head")).toContainElement(screen.getByLabelText("KinDisk"));
  fireEvent.click(toggle);
  expect(container.querySelector(".workspace")).toHaveClass("is-collapsed");
  expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute("title", "Account");
  fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
  expect(container.querySelector(".workspace")).not.toHaveClass("is-collapsed");
});
test("the folder path only appears once inside a folder", () => {
  render(<App authState="signed-in" items={ITEMS} />);
  expect(screen.queryByRole("navigation", { name: "Folder path" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Projects" }));
  expect(screen.getByRole("navigation", { name: "Folder path" })).toBeInTheDocument();
});
function row(name) {
  return screen.getByText(name, { selector: ".file-name, .folder-link" }).closest("tr");
}
test("clicking anywhere on a row selects only that item, and ctrl-click adds another", () => {
  render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.click(row("Projects").querySelector(".size-column"), { detail: 1 });
  expect(row("Projects")).toHaveClass("is-selected");
  fireEvent.click(row("Elsewhere"), { detail: 1 });
  expect(row("Projects")).not.toHaveClass("is-selected");
  fireEvent.click(row("Projects"), { detail: 1, ctrlKey: true });
  expect(screen.getByLabelText("Selection")).toHaveTextContent("2 selected");
});
test("a mouse click on a folder name selects it and a double click opens it", () => {
  render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.click(screen.getByRole("button", { name: "Projects" }), { detail: 1 });
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("My Files");
  expect(row("Projects")).toHaveClass("is-selected");
  fireEvent.doubleClick(row("Projects"));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Projects");
  expect(screen.queryByLabelText("Selection")).not.toBeInTheDocument();
  fireEvent.doubleClick(row("notes.md"));
  expect(window.location.pathname).toMatch(/^\/file\//);
});
test("Select mode shows the checkboxes, toggles rows without opening, and Done clears", () => {
  const { container } = render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.click(screen.getByRole("button", { name: "Select" }));
  expect(container.querySelector(".file-browser")).toHaveClass("is-selecting");
  fireEvent.click(row("Projects"), { detail: 1 });
  fireEvent.click(row("Elsewhere"), { detail: 1 });
  fireEvent.doubleClick(row("Projects"));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("My Files");
  expect(screen.getByLabelText("Selection")).toHaveTextContent("2 selected");
  fireEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(container.querySelector(".file-browser")).not.toHaveClass("is-selecting");
  expect(screen.queryByLabelText("Selection")).not.toBeInTheDocument();
});
test("storage expands into a breakdown by file type only when one is supplied", () => {
  const breakdown = [
    { type: "Videos", bytes: 60 },
    { type: "Photos", bytes: 20 },
  ];
  const { rerender } = render(<StorageMeter used={80} total={100} />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  rerender(<StorageMeter used={80} total={100} breakdown={breakdown} />);
  expect(screen.queryByRole("list", { name: "Storage by file type" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Show breakdown" }));
  const list = screen.getByRole("list", { name: "Storage by file type" });
  expect(list).toHaveTextContent("Videos60 B");
  expect(list).toHaveTextContent("Photos20 B");
  fireEvent.click(screen.getByRole("button", { name: "Hide breakdown" }));
  expect(screen.queryByRole("list", { name: "Storage by file type" })).not.toBeInTheDocument();
});
test("the Account item is a plain link to the account settings page", () => {
  render(<App authState="signed-in" />);
  const nav = screen.getByRole("complementary", { name: "Workspace" });
  expect(within(nav).queryByRole("link", { name: "Settings" })).not.toBeInTheDocument();
  const account = within(nav).getByRole("link", { name: "Account" });
  expect(account).not.toHaveAttribute("aria-current");
  fireEvent.click(account);
  expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  expect(window.location.pathname).toBe("/settings");
  expect(account).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("heading", { name: "Account Settings", level: 1 })).toBeInTheDocument();
});
test("the avatar menu offers switching users or signing out to the homepage", () => {
  window.history.replaceState(null, "", "/settings");
  render(<App authState="signed-in" />);
  fireEvent.click(screen.getByRole("button", { name: "User menu" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
  expect(window.location.pathname).toBe("/");
  expect(screen.getByRole("heading", { name: "My Files" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "User menu" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Switch user" }));
  expect(window.location.pathname).toBe("/login");
});
test.each([
  [false, "full"],
  [true, "reduce"],
])(
  "motion follows the system by default (reduced: %s) and can be overridden",
  (reduced, initial) => {
    vi.stubGlobal("matchMedia", (query) => ({
      matches: reduced && query.includes("reduced-motion"),
      addEventListener() {},
      removeEventListener() {},
    }));
    window.history.replaceState(null, "", "/settings");
    render(<App authState="signed-in" />);
    expect(document.documentElement.dataset.motion).toBe(initial);
    const motion = screen.getByLabelText("Motion");
    fireEvent.change(motion, { target: { value: "reduce" } });
    expect(document.documentElement.dataset.motion).toBe("reduce");
    fireEvent.change(motion, { target: { value: "full" } });
    expect(document.documentElement.dataset.motion).toBe("full");
  },
);
test("settings leads with the account and keeps explanations in tooltips", () => {
  window.history.replaceState(null, "", "/settings");
  const account = { username: "sam", role: "Member" };
  const { container } = render(<App authState="signed-in" account={account} />);
  const profile = screen.getByRole("region", { name: "Account" });
  expect(profile).toHaveTextContent("sam");
  expect(profile).not.toHaveTextContent(/email|member since|last sign-in/i);
  expect(profile).toHaveTextContent("Member");
  expect(within(profile).getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  expect(within(profile).queryByRole("button", { name: "Sign in" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "About settings" })).not.toBeInTheDocument();
  for (const name of ["appearance", "motion", "clock format", "timestamps"]) {
    const help = screen.getByRole("button", { name: `About ${name}` });
    expect(document.getElementById(help.getAttribute("aria-describedby"))).toHaveAttribute(
      "role",
      "tooltip",
    );
  }
  const loose = [...container.querySelectorAll("main p")].filter((el) => !el.closest(".account"));
  expect(loose).toHaveLength(0);
});
test("until authentication exists the profile shows a demo user", () => {
  window.history.replaceState(null, "", "/settings");
  render(<App authState="signed-in" />);
  const profile = screen.getByRole("region", { name: "Account" });
  expect(profile).toHaveTextContent("demo");
  expect(profile).toHaveTextContent("Administrator");
  expect(within(profile).queryByRole("button", { name: "Sign in" })).not.toBeInTheDocument();
});
test("a menu opened by mouse highlights nothing, and by keyboard focuses its first item", () => {
  render(<App authState="signed-in" items={ITEMS} />);
  const avatar = screen.getByRole("button", { name: "User menu" });
  fireEvent.click(avatar, { detail: 1 });
  expect(screen.getByRole("menu")).toHaveFocus();
  fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowUp" });
  expect(screen.getByRole("menuitem", { name: "Sign out" })).toHaveFocus();
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  fireEvent.click(avatar);
  expect(screen.getByRole("menuitem", { name: "Switch user" })).toHaveFocus();
});
test("the top bar searches My Files and Shared from any page and replaces Sign in", () => {
  window.history.replaceState(null, "", "/settings");
  const shared = [
    { id: "s", name: "Trip", parent: null, kind: "Folder" },
    { id: "s1", name: "notes.md", parent: "s", kind: "File" },
  ];
  render(<App authState="signed-in" items={ITEMS} sharedItems={shared} />);
  expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
  const search = screen.getByRole("searchbox");
  expect(search.closest("header")).not.toBeNull();
  search.focus();
  fireEvent.change(search, { target: { value: "notes" } });
  expect(search).toHaveFocus();
  expect(screen.getAllByText("notes.md")).toHaveLength(3);
  expect(screen.getByText("Shared / Trip")).toBeInTheDocument();
  fireEvent.change(search, { target: { value: "trip" } });
  fireEvent.click(screen.getByRole("button", { name: "Trip" }));
  expect(window.location.pathname).toBe("/shared");
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Trip");
});

test.each(["/", "/shared", "/settings", "/group-settings"])(
  "%s waits while auth is pending, then sends a signed-out visitor to sign in",
  (path) => {
    window.history.replaceState(null, "", path);
    const length = window.history.length;
    const { rerender } = render(<App items={ITEMS} />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    expect(screen.queryByRole("navigation", { name: "Main navigation" })).not.toBeInTheDocument();
    expect(screen.queryByText("Projects")).not.toBeInTheDocument();
    expect(window.location.pathname).toBe(path);
    rerender(<App items={ITEMS} authState="signed-out" />);
    expect(window.location.pathname).toBe("/login");
    expect(window.history.length).toBe(length);
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  },
);

test.each(["Administrator", "Owner", "Member"])("the avatar menu shows %s every page", (role) => {
  render(<App authState="signed-in" account={{ username: "sam", role }} />);
  const avatar = screen.getByRole("button", { name: "User menu" });
  expect(avatar).toHaveTextContent("SA");
  expect(avatar.closest("header")).not.toBeNull();
  fireEvent.click(avatar);
  const items = screen.getAllByRole("menuitem");
  expect(items.map((el) => el.textContent)).toEqual([
    "Switch user",
    "Settings",
    "Group Settings",
    "Sign out",
  ]);
  expect(screen.getByRole("menuitem", { name: "Sign out" })).toHaveClass("is-danger");
  fireEvent.click(screen.getByRole("menuitem", { name: "Settings" }));
  expect(window.location.pathname).toBe("/settings");
});

test("column headers sort one category at a time, ascending then descending", () => {
  const file = (id, name, sizeBytes, day) => ({
    id,
    name,
    parent: null,
    kind: "File",
    sizeBytes,
    createdAt: day ? `2026-01-0${day}T00:00:00Z` : null,
  });
  const items = [
    file("b", "b10.txt", 5, 1),
    file("a", "b9.pdf", 50, 3),
    file("u", "unknown.zip", null, null),
    { id: "f", name: "zeta", parent: null, kind: "Folder" },
  ];
  const { container } = render(<App authState="signed-in" items={items} />);
  const names = () =>
    [...container.querySelectorAll("tbody .file-name, tbody .folder-link")].map(
      (el) => el.textContent,
    );
  const header = (label) => screen.getByRole("columnheader", { name: label });
  const press = (label) => fireEvent.click(screen.getByRole("button", { name: label }));
  press("Name");
  expect(names()).toEqual(["zeta", "b9.pdf", "b10.txt", "unknown.zip"]);
  expect(header("Name")).toHaveAttribute("aria-sort", "ascending");
  press("Name");
  expect(names()).toEqual(["zeta", "unknown.zip", "b10.txt", "b9.pdf"]);
  expect(header("Name")).toHaveAttribute("aria-sort", "descending");
  press("Size");
  expect(names()).toEqual(["zeta", "b10.txt", "b9.pdf", "unknown.zip"]);
  expect(header("Name")).not.toHaveAttribute("aria-sort");
  press("Size");
  expect(names()).toEqual(["zeta", "b9.pdf", "b10.txt", "unknown.zip"]);
  press("Uploaded");
  expect(names()).toEqual(["zeta", "b10.txt", "b9.pdf", "unknown.zip"]);
  press("Type");
  expect(names()).toEqual(["unknown.zip", "zeta", "b9.pdf", "b10.txt"]);
});

function trashFromMenu(name) {
  fireEvent.click(screen.getByRole("button", { name: `Actions for ${name}` }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Move to Trash" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes, move to Trash" }));
}
const sidebar = () => screen.getByRole("complementary", { name: "Workspace" });
test("deleting moves an item and its contents to Trash, where it can be restored", () => {
  const items = [
    { id: "f", name: "Taxes", parent: null, kind: "Folder" },
    { id: "c", name: "return.pdf", parent: "f", kind: "File", sizeBytes: 2000 },
  ];
  const storage = {
    used: 2000,
    total: 10000,
    breakdown: [{ type: "Documents", bytes: 2000 }],
  };
  render(<App authState="signed-in" items={items} storage={storage} />);
  trashFromMenu("Taxes");
  expect(screen.queryByRole("button", { name: "Taxes" })).not.toBeInTheDocument();
  const meter = within(sidebar()).getByRole("region", { name: "Storage" });
  expect(meter).toHaveTextContent("Used2 KB");
  expect(meter).toHaveTextContent("Trash2 KB");
  fireEvent.click(within(meter).getByRole("button", { name: "Show breakdown" }));
  const legend = screen.getByRole("list", { name: "Storage by file type" });
  expect(legend).toHaveTextContent("Trash2 KB");
  expect(legend).not.toHaveTextContent("Documents");
  const link = within(sidebar()).getByRole("link", { name: "Trash" });
  const account = within(sidebar()).getByRole("link", { name: "Account" });
  expect(link.compareDocumentPosition(account)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  fireEvent.click(link);
  expect(screen.getByRole("heading", { name: "Trash", level: 1 })).toBeInTheDocument();
  expect(screen.getByRole("row", { name: /Taxes/ })).toHaveTextContent("30 days left");
  fireEvent.click(screen.getByRole("button", { name: "Restore Taxes" }));
  expect(screen.getByRole("heading", { name: "Trash is empty" })).toBeInTheDocument();
  expect(meter).toHaveTextContent("Trash0 B");
  fireEvent.click(screen.getByRole("link", { name: "My Files" }));
  expect(screen.getByRole("button", { name: "Taxes" })).toBeInTheDocument();
});
test("deleting forever asks first, frees the storage, and old items expire after 30 days", () => {
  const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();
  const trash = [
    { id: "a", name: "old.zip", parent: null, kind: "File", sizeBytes: 500, deletedAt: ago(31) },
    { id: "b", name: "new.zip", parent: null, kind: "File", sizeBytes: 700, deletedAt: ago(10) },
  ];
  window.history.replaceState(null, "", "/trash");
  const storage = { used: 1200, total: 10000, breakdown: [] };
  render(<App authState="signed-in" trash={trash} storage={storage} />);
  const meter = within(sidebar()).getByRole("region", { name: "Storage" });
  expect(screen.queryByText("old.zip")).not.toBeInTheDocument();
  expect(meter).toHaveTextContent("Used700 B");
  expect(screen.getByRole("row", { name: /new.zip/ })).toHaveTextContent("20 days left");
  fireEvent.click(screen.getByRole("button", { name: "Delete new.zip forever" }));
  expect(screen.getByRole("dialog")).toHaveTextContent("new.zip");
  fireEvent.click(screen.getByRole("button", { name: "Delete Permanently" }));
  expect(screen.queryByText("new.zip")).not.toBeInTheDocument();
  expect(meter).toHaveTextContent("Used0 B");
});
test("shared items cannot be moved to Trash", () => {
  window.history.replaceState(null, "", "/shared");
  render(<App authState="signed-in" sharedItems={ITEMS} />);
  fireEvent.click(screen.getByRole("button", { name: "Actions for Projects" }));
  expect(screen.queryByRole("menuitem", { name: "Move to Trash" })).not.toBeInTheDocument();
});

test("one selected row has no selection bar; two do", () => {
  render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.click(row("Projects"), { detail: 1 });
  expect(screen.queryByLabelText("Selection")).not.toBeInTheDocument();
  fireEvent.click(row("Elsewhere"), { detail: 1, ctrlKey: true });
  expect(screen.getByLabelText("Selection")).toHaveTextContent("2 selected");
});
test("cancelling the question keeps the item", () => {
  render(<App authState="signed-in" items={ITEMS} />);
  fireEvent.keyDown(row("Projects"), { key: "Delete" });
  expect(screen.getByRole("dialog")).toHaveTextContent("Are you sure");
  expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(row("Projects")).toBeInTheDocument();
});
test("emptying Trash holds Delete Permanently for five seconds", () => {
  vi.useFakeTimers();
  const file = (id) => ({
    id,
    name: `${id}.zip`,
    parent: null,
    kind: "File",
    sizeBytes: 5,
    deletedAt: new Date().toISOString(),
  });
  window.history.replaceState(null, "", "/trash");
  render(<App authState="signed-in" trash={[file("a"), file("b")]} />);
  fireEvent.click(screen.getByRole("button", { name: "Empty Trash" }));
  const confirm = () => screen.getByRole("button", { name: /^Delete Permanently/ });
  expect(confirm()).toBeDisabled();
  expect(confirm()).toHaveTextContent("(5)");
  act(() => vi.advanceTimersByTime(4000));
  expect(confirm()).toBeDisabled();
  expect(confirm()).toHaveTextContent("(1)");
  act(() => vi.advanceTimersByTime(1000));
  expect(confirm()).toBeEnabled();
  fireEvent.click(confirm());
  expect(screen.getByRole("heading", { name: "Trash is empty" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Empty Trash" })).not.toBeInTheDocument();
  vi.useRealTimers();
});
