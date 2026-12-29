export function filePath(id) {
  return `/file/${encodeURIComponent(id)}`;
}
export function filesPath(page, { folder, search } = {}) {
  const params = new URLSearchParams();
  if (folder) params.set("folder", folder);
  if (search) params.set("q", search);
  return `${page}${params.size ? `?${params}` : ""}`;
}
