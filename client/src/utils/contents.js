// Contents API adapter: the only place that knows the shape of GET /api/user/contents.
// Swap this file out when the real data layer (Axios + TanStack Query) arrives.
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

// PostgreSQL BIGINT arrives as a string; keep it only while it is an exact, safe number.
function toSize(value) {
  if (value == null || value === "") return null;
  const size = Number(value);
  return Number.isSafeInteger(size) && size >= 0 ? size : null;
}

// Flattens the nested { folders, files } tree into FileBrowser's flat item list.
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
      // The API does not select created_at yet, so dates show as "—" until it does.
      createdAt: file.created_at ?? null,
      sizeBytes: toSize(file.storage_used),
    });
  }
  return items;
}
