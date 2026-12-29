import { StrictMode, useEffect, useLayoutEffect } from "react";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../app/App.jsx";
import { AuthProvider } from "./AuthContext.jsx";
import { UserDataProvider, useUserData } from "./UserDataContext.jsx";

const json = (status, body) => new Response(JSON.stringify(body), { status });
const file = (id, name, parent = null) => ({
  file_id: id,
  file_name: name,
  files_parent: parent,
  storage_used: "2000",
});
const tree = (...files) => ({ folders: [], files });
const CONTENTS = "/api/user/contents";
const TRASH = "/api/user/trash";
const FOLDER = { id: "d1", kind: "Folder" };
const FILE = { id: "x1", kind: "File" };

let data;
function Probe() {
  const current = useUserData();
  const { loadContents } = current;
  useLayoutEffect(() => {
    data = current;
  }, [current]);
  useEffect(() => {
    loadContents();
  }, [loadContents]);
  return <p>{current.contents.status}</p>;
}
const show = (Wrapper = "div", auth = { state: "signed-in" }) =>
  render(
    <Wrapper>
      <AuthProvider {...auth}>
        <UserDataProvider>
          <Probe />
        </UserDataProvider>
      </AuthProvider>
    </Wrapper>,
  );
const names = () => data.contents.items.map((item) => item.name);
const calls = () => fetch.mock.calls.map(([url, options]) => `${options.method ?? "GET"} ${url}`);
const lastBody = () => JSON.parse(fetch.mock.calls.findLast(([, o]) => o.body)[1].body);
function held() {
  let resolve;
  const promise = new Promise((done) => (resolve = done));
  return { promise, resolve };
}
// Answers GETs from `state`, and every change with `changed`.
function serve(state, changed = () => json(200, {})) {
  fetch.mockImplementation(async (url, options) => {
    if (options.method) return changed(url, options);
    return json(200, url === TRASH ? state.trash : state.contents);
  });
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  window.scrollTo = vi.fn();
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("goes from loading to loaded with one request, even in StrictMode", async () => {
  const reply = held();
  fetch.mockReturnValue(reply.promise);
  show(StrictMode);
  expect(screen.getByText("loading")).toBeInTheDocument();
  expect(data.contents.loading).toBe(true);
  await act(async () => reply.resolve(json(200, tree(file("x1", "notes.md")))));
  expect(screen.getByText("loaded")).toBeInTheDocument();
  expect(names()).toEqual(["notes.md"]);
  await act(() => data.loadContents());
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("a failed load shows the server's message and can be asked for again", async () => {
  fetch.mockResolvedValueOnce(json(500, { status: 500, error: "Development User Missing" }));
  show();
  await screen.findByText("idle");
  expect(data.contents).toMatchObject({ error: "Development User Missing", loading: false });
  fetch.mockResolvedValueOnce(json(200, tree(file("x1", "notes.md"))));
  await act(() => data.loadContents());
  expect(data.contents).toMatchObject({ status: "loaded", error: "" });
});

test("an unexpected reply is an error, not an empty drive", async () => {
  fetch.mockResolvedValueOnce(json(200, {}));
  show();
  await screen.findByText("idle");
  expect(data.contents.error).toBe("The API returned an unexpected contents format.");
});

test("a change aborts the older request, and only the latest one counts", async () => {
  const first = held();
  fetch.mockReturnValueOnce(first.promise);
  show();
  serve({ contents: tree(file("x1", "new.md")) });
  await act(() => data.rename(FILE, "new.md"));
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  expect(data.contents.status).toBe("loaded");
  await act(async () => first.resolve(json(200, tree(file("x1", "old.md")))));
  expect(names()).toEqual(["new.md"]);
  expect(data.contents.status).toBe("loaded");
});

test("rows stay available while a change is being fetched", async () => {
  serve({ contents: tree(file("x1", "notes.md")) });
  show();
  await screen.findByText("loaded");
  const refetch = held();
  fetch.mockResolvedValueOnce(json(200, {})).mockReturnValueOnce(refetch.promise);
  await act(async () => void data.rename(FILE, "b.md"));
  expect(data.contents).toMatchObject({ status: "loading", loading: false });
  expect(names()).toEqual(["notes.md"]);
  await act(async () => refetch.resolve(json(200, tree(file("x1", "b.md")))));
  expect(names()).toEqual(["b.md"]);
});

test.each([
  [
    "creates a folder",
    (d) => d.createFolder({ name: "A", parentId: "d1" }),
    "POST /api/user/folders",
    { folder_name: "A", parent_folder_id: "d1" },
  ],
  [
    "renames a folder",
    (d) => d.rename(FOLDER, "B"),
    "PATCH /api/user/folders/d1",
    { folder_name: "B" },
  ],
  [
    "renames a file",
    (d) => d.rename(FILE, "b.md"),
    "PATCH /api/user/files/x1",
    { file_name: "b.md" },
  ],
  [
    "moves a file",
    (d) => d.move(FILE, "d1"),
    "PATCH /api/user/files/x1/folder",
    { folder_id: "d1" },
  ],
  [
    "moves a folder",
    (d) => d.move(FOLDER, "d2"),
    "PATCH /api/user/folders/d1/parent",
    { parent_folder_id: "d2" },
  ],
  [
    "moves a file to the top",
    (d) => d.move(FILE, null),
    "PATCH /api/user/files/x1/folder",
    { folder_id: null },
  ],
])("%s, then refetches the contents", async (_, change, call, body) => {
  serve({ contents: tree() });
  show();
  await screen.findByText("loaded");
  fetch.mockClear();
  await act(() => change(data));
  expect(calls()).toEqual([call, `GET ${CONTENTS}`]);
  expect(lastBody()).toEqual(body);
});

test("trashing and restoring refetch both the contents and the trash", async () => {
  const trashed_at = "2026-12-28T12:00:00Z";
  serve({
    contents: tree(),
    trash: {
      folders: [
        {
          folder_id: "d1",
          folder_name: "Old",
          parent_folder_id: null,
          trashed_at: "2026-12-20T12:00:00Z",
        },
      ],
      files: [{ file_id: "x1", file_name: "a.md", files_parent: "d9", trashed_at }],
    },
  });
  show();
  await screen.findByText("loaded");
  fetch.mockClear();
  await act(() => data.moveToTrash([FILE, FOLDER]));
  expect(calls().slice(0, 2)).toEqual([
    "POST /api/user/files/x1/trash",
    "POST /api/user/folders/d1/trash",
  ]);
  expect(calls().slice(2).sort()).toEqual([`GET ${CONTENTS}`, `GET ${TRASH}`]);
  expect(data.trash.items).toEqual([
    {
      id: "x1",
      name: "a.md",
      parent: "d9",
      kind: "File",
      createdAt: null,
      sizeBytes: null,
      deletedAt: trashed_at,
    },
    {
      id: "d1",
      name: "Old",
      parent: null,
      kind: "Folder",
      createdAt: null,
      sizeBytes: null,
      deletedAt: "2026-12-20T12:00:00Z",
    },
  ]);
  fetch.mockClear();
  await act(() => data.restore(FOLDER));
  expect(calls()[0]).toBe("POST /api/user/folders/d1/restore");
  expect(calls()).toHaveLength(3);
});

test("a rejected change passes the server's message on and does not refetch", async () => {
  serve({ contents: tree() }, () => json(404, { status: 404, error: "File not found" }));
  show();
  await screen.findByText("loaded");
  fetch.mockClear();
  await expect(data.rename(FILE, "b.md")).rejects.toThrow("File not found");
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("when part of a selection cannot be trashed, it says so and still refetches", async () => {
  serve({ contents: tree(), trash: tree() }, (url) =>
    url.includes("x1") ? json(404, { error: "File not found" }) : json(200, {}),
  );
  show();
  await screen.findByText("loaded");
  fetch.mockClear();
  let error;
  await act(async () => {
    error = await data.moveToTrash([FILE, FOLDER]).catch((caught) => caught);
  });
  expect(error.message).toBe("1 of 2 items could not be moved to Trash. File not found");
  expect(calls()).toContain(`GET ${CONTENTS}`);
});

test("nothing is offered that the server cannot do", async () => {
  serve({ contents: tree() });
  show();
  await screen.findByText("loaded");
  expect(data.purge).toBeUndefined();
  expect(data.createFile).toBeUndefined();
  expect(data.storage).toBeNull();
  expect(data.trash.bytes).toBeNull();
});

test("a 401 signs the user out and forgets their files", async () => {
  const routes = { session: "/s", signIn: "/i", signOut: "/o" };
  fetch
    .mockResolvedValueOnce(json(200, tree(file("x1", "notes.md"))))
    .mockResolvedValueOnce(json(200, { user_id: "u1", username: "sam" }));
  function Status() {
    return <Probe />;
  }
  render(
    <AuthProvider routes={routes}>
      <UserDataProvider>
        <Status />
      </UserDataProvider>
    </AuthProvider>,
  );
  await screen.findByText("loaded");
  await waitFor(() => expect(names()).toEqual(["notes.md"]));
  fetch.mockResolvedValue(json(401, { error: "Unauthorized" }));
  await act(async () => void (await data.rename(FILE, "b.md").catch(() => {})));
  expect(data.contents).toMatchObject({ status: "idle", items: [] });
});

test("shows contents from the API at the root folder", async () => {
  fetch.mockResolvedValue(
    json(200, {
      folders: [
        {
          folder_id: "f1",
          folder_name: "Projects",
          parent_folder_id: null,
          folders: [],
          files: [],
        },
      ],
      files: [file("x1", "notes.md")],
    }),
  );
  render(<App authState="signed-in" />);
  expect(await screen.findByText("Projects")).toBeInTheDocument();
  expect(screen.getByText("notes.md")).toBeInTheDocument();
  expect(screen.getByText("2 KB")).toBeInTheDocument();
});

test("shows the error when the load fails", async () => {
  fetch.mockResolvedValue({ ok: false, status: 503 });
  render(<App authState="signed-in" />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not load your files: Request failed (HTTP 503).",
  );
  expect(screen.queryByRole("button", { name: "Refresh" })).not.toBeInTheDocument();
});
