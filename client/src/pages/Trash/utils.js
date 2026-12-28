import { ancestorsOf, itemPath } from "../../utils/files.js";

// Where a trashed item was. Blank when a folder on the way is not in either list, because the
// server does not list what is inside a trashed folder.
export function trashedPath(item, items) {
  const top = ancestorsOf(item, items)[0] ?? item;
  return top.parent === null ? itemPath(item, items) : "";
}
