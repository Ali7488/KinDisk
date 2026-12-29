import { useState } from "react";
import { UserDataContext } from "../context/UserDataContext.jsx";
import { storageAfter } from "./storage.js";
import { TRASH_DAYS, resolveTrash, sizeOf, withDescendants } from "./trash.js";

const EMPTY = [];
const NO_CHANGES = { marks: new Map(), purged: new Set(), edits: new Map() };
const nothing = async () => {};

// The same interface as UserDataProvider, kept in memory. Nothing here calls the API.
export default function DemoDataProvider({
  items: suppliedItems = EMPTY,
  trash: suppliedTrash = EMPTY,
  sharedItems = EMPTY,
  storage = null,
  transfers = EMPTY,
  loading = false,
  error = "",
  children,
}) {
  const [created, setCreated] = useState(EMPTY);
  const [changes, setChanges] = useState(NO_CHANGES);
  const [openedAt] = useState(Date.now);
  const all = [...suppliedItems, ...created, ...suppliedTrash].map((item) => ({
    ...item,
    ...changes.edits.get(item.id),
  }));
  const resolved = resolveTrash(all, changes, openedAt);

  function mark(ids, deletedAt) {
    setChanges((current) => ({
      ...current,
      marks: new Map([...current.marks, ...ids.map((id) => [id, deletedAt])]),
    }));
  }
  function edit(id, change) {
    setChanges((current) => ({
      ...current,
      edits: new Map([...current.edits, [id, { ...current.edits.get(id), ...change }]]),
    }));
  }
  function create(kind, { name, parentId }) {
    const item = {
      id: crypto.randomUUID(),
      name,
      parent: parentId,
      kind,
      createdAt: new Date().toISOString(),
      sizeBytes: null,
      local: true,
    };
    setCreated((current) => [...current, item]);
  }

  const value = {
    contents: {
      items: resolved.live,
      status: loading ? "loading" : "loaded",
      loading,
      error,
    },
    trash: {
      items: resolved.entries,
      status: "loaded",
      loading: false,
      error: "",
      bytes: sizeOf(resolved.inTrash),
      days: TRASH_DAYS,
    },
    sharedItems,
    storage: storageAfter(storage, { items: suppliedItems, trash: suppliedTrash }, resolved),
    transfers,
    loadContents: nothing,
    loadTrash: nothing,
    loadStorage: nothing,
    loadUser: nothing,
    createFolder: async (item) => create("Folder", item),
    createFile: async (item) => create("File", item),
    rename: async (item, name) => edit(item.id, { name }),
    move: async (item, folderId) => edit(item.id, { parent: folderId }),
    moveToTrash: async (items) =>
      mark(
        items.map((item) => item.id),
        new Date().toISOString(),
      ),
    async restore(item) {
      mark([...withDescendants(all, [item.id])], null);
      if (item.parent && !resolved.live.some((other) => other.id === item.parent))
        edit(item.id, { parent: null });
    },
    async purge(items) {
      const roots = items.map((item) => item.id);
      const ids = withDescendants(resolved.inTrash, roots, resolved.own);
      setChanges((current) => ({ ...current, purged: new Set([...current.purged, ...ids]) }));
    },
  };
  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
}
