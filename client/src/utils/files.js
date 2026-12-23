const extensions = {
  pdf: "PDF",
  doc: "Document",
  docx: "Document",
  odt: "Document",
  txt: "Text",
  md: "Text",
  rtf: "Text",
  jpg: "Image",
  jpeg: "Image",
  png: "Image",
  gif: "Image",
  webp: "Image",
  svg: "Image",
  mp3: "Audio",
  wav: "Audio",
  flac: "Audio",
  m4a: "Audio",
  mp4: "Video",
  mov: "Video",
  webm: "Video",
  mkv: "Video",
  csv: "Spreadsheet",
  xls: "Spreadsheet",
  xlsx: "Spreadsheet",
  ods: "Spreadsheet",
  zip: "Archive",
  tar: "Archive",
  gz: "Archive",
  "7z": "Archive",
  js: "Code",
  jsx: "Code",
  ts: "Code",
  py: "Code",
  sql: "Code",
  html: "Code",
  css: "Code",
  json: "Code",
};
export function fileType(item) {
  return item.kind === "Folder"
    ? "Folder"
    : (extensions[item.name?.split(".").at(-1)?.toLowerCase()] ?? "File");
}
const sortValues = {
  name: (item) => item.name,
  type: fileType,
  size: (item) => (item.kind === "Folder" ? null : item.sizeBytes),
  createdAt: (item) => (item.createdAt ? Date.parse(item.createdAt) : null),
};
const compareText = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }).compare;
// One column at a time. Folders stay on top except when sorting by type, and a missing value
// stays at the bottom in both directions. Ties are ordered by name.
// Folder ids that have anything directly inside.
export function filledFolders(items) {
  return new Set(items.map((item) => item.parent));
}
// What Home offers: files, newest first, with undated ones last in the order they were loaded.
// Folders stand in when there are no files, so the list is only empty when there is nothing at all.
export function recentItems(items, count = 10) {
  const time = (item) => new Date(item.createdAt ?? 0).getTime() || 0;
  const files = items.filter((item) => item.kind !== "Folder");
  return [...(files.length ? files : items)].sort((a, b) => time(b) - time(a)).slice(0, count);
}
export function sortItems(items, sort) {
  if (!sort) return items;
  const value = sortValues[sort.key];
  const sign = sort.direction === "descending" ? -1 : 1;
  const missing = (v) => v == null || Number.isNaN(v);
  return [...items].sort((a, b) => {
    const folders = sort.key === "type" ? 0 : (b.kind === "Folder") - (a.kind === "Folder");
    const x = value(a),
      y = value(b);
    return (
      folders ||
      missing(x) - missing(y) ||
      (missing(x) ? 0 : sign * (typeof x === "string" ? compareText(x, y) : x - y)) ||
      compareText(a.name, b.name)
    );
  });
}
const categories = {
  Video: "Videos",
  Image: "Photos",
  Archive: "Archives",
  PDF: "Documents",
  Document: "Documents",
  Text: "Documents",
  Spreadsheet: "Documents",
  Audio: "Audio",
};
export function storageCategory(item) {
  return categories[fileType(item)] ?? "Other";
}
// The folders above an item, outermost first. A cycle in the data ends the walk.
export function ancestorsOf(item, items) {
  const byId = new Map(items.map((node) => [node.id, node]));
  const ancestors = [],
    visited = new Set([item.id]);
  let parent = byId.get(item.parent);
  while (parent && !visited.has(parent.id)) {
    ancestors.unshift(parent);
    visited.add(parent.id);
    parent = byId.get(parent.parent);
  }
  return ancestors;
}
export function itemPath(item, items, root = "My Files") {
  return [root, ...ancestorsOf(item, items).map((node) => node.name)].join(" / ");
}
export function searchItems(items, query) {
  const term = query.trim().toLocaleLowerCase();
  return term ? items.filter((item) => item.name.toLocaleLowerCase().includes(term)) : [];
}
export function validateName(value, kind) {
  const name = value.trim();
  if (
    !name ||
    name === "." ||
    name === ".." ||
    name.length > 120 ||
    /[\\/]/.test(name) ||
    [...value].some((character) => character.charCodeAt(0) < 32)
  )
    return "Use a name of 1–120 characters without slashes or control characters.";
  if (kind === "File" && (!name.includes(".") || name.endsWith(".")))
    return "Include a file extension, such as notes.md.";
  return "";
}
export function rowActions(
  item,
  { openFolder, showLocation, toggleSelection, moveToTrash, selected, searching },
) {
  return [
    ...(item.kind === "Folder"
      ? [{ id: "open", label: "Open folder", run: () => openFolder(item.id) }]
      : []),
    ...(searching
      ? [{ id: "location", label: "Show location", run: () => showLocation(item.parent) }]
      : []),
    { id: "select", label: selected ? "Deselect" : "Select", run: () => toggleSelection(item.id) },
    ...(moveToTrash
      ? [{ id: "trash", label: "Move to Trash", danger: true, run: () => moveToTrash([item.id]) }]
      : []),
  ];
}
