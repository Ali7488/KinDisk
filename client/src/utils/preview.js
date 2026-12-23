// How the viewer shows a file, chosen by extension. HTML and SVG are deliberately "text":
// their source is shown and they are never rendered as markup.
const kinds = {
  image: ["jpg", "jpeg", "png", "gif", "webp"],
  video: ["mp4", "mov", "webm", "mkv"],
  audio: ["mp3", "wav", "flac", "m4a"],
  pdf: ["pdf"],
  text: ["txt", "md", "csv", "json", "log", "js", "jsx", "ts", "py", "sql", "css", "html", "svg"],
};
export function previewKind(name) {
  const extension = name.split(".").at(-1).toLowerCase();
  return Object.keys(kinds).find((kind) => kinds[kind].includes(extension)) ?? null;
}
