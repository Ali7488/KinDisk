export function fileUrl(item) {
  return item.url ?? null;
}

// The files either side of this one: in the order it was opened from, or else in its folder.
export function neighbours(file, items, order) {
  if (!file) return {};
  const ids = order ?? items.filter((item) => item.parent === file.parent).map((item) => item.id);
  const files = ids
    .map((id) => items.find((item) => item.id === id && item.kind !== "Folder"))
    .filter(Boolean);
  const position = files.findIndex((item) => item.id === file.id);
  return { previous: files[position - 1], next: position < 0 ? undefined : files[position + 1] };
}

export function readText(response) {
  return response.text();
}

export async function readPdf(response) {
  const bytes = await response.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error("Not a PDF");
  return new Blob([bytes], { type: "application/pdf" });
}
