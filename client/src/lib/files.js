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
export function itemPath(item, items, root = "My files") {
  const byId = new Map(items.map((node) => [node.id, node]));
  const names = [],
    visited = new Set([item.id]);
  let parent = byId.get(item.parent);
  while (parent && !visited.has(parent.id)) {
    names.unshift(parent.name);
    visited.add(parent.id);
    parent = byId.get(parent.parent);
  }
  return [root, ...names].join(" / ");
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
  { openFolder, showLocation, toggleSelection, selected, searching },
) {
  return [
    ...(item.kind === "Folder"
      ? [{ id: "open", label: "Open folder", run: () => openFolder(item.id) }]
      : []),
    ...(searching
      ? [{ id: "location", label: "Show location", run: () => showLocation(item.parent) }]
      : []),
    { id: "select", label: selected ? "Deselect" : "Select", run: () => toggleSelection(item.id) },
  ];
}
