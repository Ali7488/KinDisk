// Trash is a view over the loaded items; nothing here reaches a server.
export const TRASH_DAYS = 30;
export const DAY = 24 * 3600 * 1000;

// Ids of the roots and everything under them, not descending past anything in `stop`.
export function withDescendants(items, roots, stop = new Set()) {
  const found = new Set(roots);
  let size = 0;
  while (found.size !== size) {
    size = found.size;
    for (const item of items) if (found.has(item.parent) && !stop.has(item.id)) found.add(item.id);
  }
  return found;
}

export function sizeOf(items) {
  return items.reduce((sum, item) => sum + (item.sizeBytes ?? 0), 0);
}

// `marks` holds this session's changes: an id maps to when it was deleted, or null once restored.
export function resolveTrash(all, { marks, purged, moved }, now) {
  const items = all
    .filter((item) => !purged.has(item.id))
    .map((item) => (moved.has(item.id) ? { ...item, parent: null } : item));
  const deletedAt = (item) => (marks.has(item.id) ? marks.get(item.id) : item.deletedAt);
  const deleted = items
    .filter((item) => deletedAt(item))
    .map((item) => ({
      ...item,
      deletedAt: deletedAt(item),
      // Deleted during this visit means later than `now`, which still reads as a full 30.
      daysLeft: Math.min(
        TRASH_DAYS,
        Math.ceil(TRASH_DAYS - (now - new Date(deletedAt(item))) / DAY),
      ),
    }));
  // Something deleted on its own keeps its own 30 days, even inside a deleted folder.
  const own = new Set(deleted.map((item) => item.id));
  const expired = withDescendants(
    items,
    deleted.filter((item) => item.daysLeft <= 0).map((item) => item.id),
    own,
  );
  const kept = items.filter((item) => !expired.has(item.id));
  const trashed = withDescendants(
    kept,
    [...own].filter((id) => !expired.has(id)),
  );
  return {
    live: kept.filter((item) => !trashed.has(item.id)),
    inTrash: kept.filter((item) => trashed.has(item.id)),
    entries: deleted
      .filter((item) => !expired.has(item.id))
      .map((item) => {
        const inside = withDescendants(kept, [item.id], own);
        return { ...item, bytes: sizeOf(kept.filter((other) => inside.has(other.id))) };
      }),
    gone: all.filter((item) => purged.has(item.id) || expired.has(item.id)),
    own,
  };
}
