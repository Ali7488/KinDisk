// The file id in a /file/:id path, or null for any other path.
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
