export function viewedFileId(path) {
  if (!path.startsWith("/file/")) return null;
  const id = path.slice("/file/".length);
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}
export function filePath(id) {
  return `/file/${encodeURIComponent(id)}`;
}
export function filesPath(page, { folder, search } = {}) {
  const params = new URLSearchParams();
  if (folder) params.set("folder", folder);
  if (search) params.set("q", search);
  return `${page}${params.size ? `?${params}` : ""}`;
}
