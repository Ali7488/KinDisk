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
export function filledFolders(items) {
  return new Set(items.map((item) => item.parent));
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
// Every folder from the top down, each one followed by the folders inside it.
export function folderTree(items, root, parent = null, depth = 1) {
  const folders = items.filter((item) => item.kind === "Folder" && item.parent === parent);
  return sortItems(folders, { key: "name", direction: "ascending" }).flatMap(({ id, name }) => {
    const path = `${root} / ${name}`;
    return [{ id, name, path, depth }, ...folderTree(items, path, id, depth + 1)];
  });
}
export function findFile(items, id) {
  return items.find((item) => item.kind !== "Folder" && String(item.id) === id);
}
export function searchableItems(items, sharedItems) {
  return [
    ...items.map((item) => ({ ...item, root: "My Files" })),
    ...sharedItems.map((item) => ({ ...item, root: "Shared" })),
  ];
}
export function searchItems(items, query) {
  const term = query.trim().toLocaleLowerCase();
  return term ? items.filter((item) => item.name.toLocaleLowerCase().includes(term)) : [];
}
export function describeItems(items) {
  return items.length === 1 ? items[0].name : `${items.length} items`;
}
// How much of a name comes before its extension.
export function baseNameLength(item) {
  const dot = item.kind === "Folder" ? -1 : item.name.lastIndexOf(".");
  return dot > 0 ? dot : item.name.length;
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
  { openFolder, showLocation, rename, moveTo, toggleSelection, moveToTrash, selected, searching },
) {
  return [
    ...(item.kind === "Folder"
      ? [{ id: "open", label: "Open folder", run: () => openFolder(item.id) }]
      : []),
    ...(searching
      ? [{ id: "location", label: "Show location", run: () => showLocation(item.parent) }]
      : []),
    ...(rename ? [{ id: "rename", label: "Rename", run: () => rename(item) }] : []),
    ...(moveTo ? [{ id: "move", label: "Move to…", run: () => moveTo(item) }] : []),
    { id: "select", label: selected ? "Deselect" : "Select", run: () => toggleSelection(item.id) },
    ...(moveToTrash
      ? [{ id: "trash", label: "Move to Trash", danger: true, run: () => moveToTrash([item.id]) }]
      : []),
  ];
}
