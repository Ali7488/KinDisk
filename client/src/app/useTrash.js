import { useState } from "react";
import { storageCategory } from "../utils/files.js";
import { resolveTrash, sizeOf, withDescendants } from "../utils/trash.js";

const NO_CHANGES = { marks: new Map(), purged: new Set(), moved: new Set() };

// Moves the session's deletions out of their file type and into a Trash group.
function withTrash(storage, supplied, resolved) {
  if (!storage) return storage;
  const live = new Set(resolved.live.map((item) => item.id));
  const breakdown = storage.breakdown?.map(({ type, bytes }) => {
    const ofType = (list) => sizeOf(list.filter((item) => storageCategory(item) === type));
    const left = ofType(supplied.items.filter((item) => !live.has(item.id)));
    const back = ofType(supplied.trash.filter((item) => live.has(item.id)));
    return { type, bytes: bytes - left + back };
  });
  return {
    used: storage.used - sizeOf(resolved.gone),
    total: storage.total,
    breakdown: breakdown && [...breakdown, { type: "Trash", bytes: sizeOf(resolved.inTrash) }],
  };
}

export function useTrash({ supplied, local, suppliedTrash, storage }) {
  const [changes, setChanges] = useState(NO_CHANGES);
  const [openedAt] = useState(Date.now);
  const all = [...supplied, ...local, ...suppliedTrash];
  // Items deleted during this visit are dated after it began, so none can expire early.
  const resolved = resolveTrash(all, changes, openedAt);
  const items = resolved.live;
  function moveToTrash(ids) {
    const now = new Date().toISOString();
    setChanges((current) => ({
      ...current,
      marks: new Map([...current.marks, ...ids.map((id) => [id, now])]),
    }));
  }
  function restore(id) {
    const entry = resolved.entries.find((item) => item.id === id);
    // If its folder is still in Trash or gone, it comes back to the top of My Files.
    const homeless = entry.parent && !items.some((item) => item.id === entry.parent);
    setChanges((current) => ({
      ...current,
      marks: new Map([...current.marks, [id, null]]),
      moved: homeless ? new Set([...current.moved, id]) : current.moved,
    }));
  }
  function purge(roots) {
    const ids = withDescendants(resolved.inTrash, roots, resolved.own);
    setChanges((current) => ({ ...current, purged: new Set([...current.purged, ...ids]) }));
  }
  return {
    all,
    items,
    entries: resolved.entries,
    trashBytes: sizeOf(resolved.inTrash),
    storage: withTrash(storage, { items: supplied, trash: suppliedTrash }, resolved),
    moveToTrash,
    restore,
    purge,
  };
}
