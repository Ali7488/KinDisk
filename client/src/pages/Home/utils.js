export function recentItems(items, count = 10) {
  const time = (item) => new Date(item.createdAt ?? 0).getTime() || 0;
  const files = items.filter((item) => item.kind !== "Folder");
  return [...(files.length ? files : items)].sort((a, b) => time(b) - time(a)).slice(0, count);
}
