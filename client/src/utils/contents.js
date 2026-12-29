function toSize(value) {
  if (value == null || value === "") return null;
  const size = Number(value);
  return Number.isSafeInteger(size) && size >= 0 ? size : null;
}

function toFolder(folder) {
  return {
    id: folder.folder_id,
    name: folder.folder_name,
    parent: folder.parent_folder_id ?? null,
    kind: "Folder",
    createdAt: null,
    sizeBytes: null,
  };
}

function toFile(file) {
  return {
    id: file.file_id,
    name: file.file_name,
    parent: file.files_parent ?? null,
    kind: "File",
    createdAt: file.created_at ?? null,
    sizeBytes: toSize(file.storage_used),
  };
}

export function toItems(tree, items = []) {
  for (const folder of tree.folders ?? []) {
    items.push(toFolder(folder));
    toItems(folder, items);
  }
  for (const file of tree.files ?? []) items.push(toFile(file));
  return items;
}

function checkLists(data, name) {
  if (!Array.isArray(data?.folders) || !Array.isArray(data?.files))
    throw new Error(`The API returned an unexpected ${name} format.`);
}

export function parseContents(data) {
  checkLists(data, "contents");
  return toItems(data);
}

// The trash comes as two flat lists in no set order. Newest first.
export function parseTrash(data) {
  checkLists(data, "trash");
  return [
    ...data.folders.map((folder) => ({ ...toFolder(folder), deletedAt: folder.trashed_at })),
    ...data.files.map((file) => ({ ...toFile(file), deletedAt: file.trashed_at })),
  ].sort((a, b) => Date.parse(b.deletedAt) - Date.parse(a.deletedAt));
}

export function parseStorage(data) {
  return { used: data.storage_used, total: data.storage_total };
}
