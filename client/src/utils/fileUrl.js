// The one place that decides where a file's bytes come from. The server has no download route
// yet, so only items that carry a `url` (the demo's samples) have one. Add the route here.
export function fileUrl(item) {
  return item.url ?? null;
}
