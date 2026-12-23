export const CONTENTS_URL = "/api/user/contents";

export async function fetchContents(signal) {
  let response;
  try {
    response = await fetch(CONTENTS_URL, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("The server could not be reached.", { cause: error });
  }
  if (!response.ok) throw new Error(`Request failed (HTTP ${response.status}).`);

  const data = await response.json().catch(() => null);
  if (!Array.isArray(data?.folders) || !Array.isArray(data?.files)) {
    throw new Error("The API returned an unexpected contents format.");
  }
  return toItems(data);
}

function toSize(value) {
  if (value == null || value === "") return null;
  const size = Number(value);
  return Number.isSafeInteger(size) && size >= 0 ? size : null;
}

export function toItems(tree, items = []) {
  for (const folder of tree.folders ?? []) {
    items.push({
      id: folder.folder_id,
      name: folder.folder_name,
      parent: folder.parent_folder_id ?? null,
      kind: "Folder",
      createdAt: null,
      sizeBytes: null,
    });
    toItems(folder, items);
  }
  for (const file of tree.files ?? []) {
    items.push({
      id: file.file_id,
      name: file.file_name,
      parent: file.files_parent ?? null,
      kind: "File",
      createdAt: file.created_at ?? null,
      sizeBytes: toSize(file.storage_used),
    });
  }
  return items;
}
