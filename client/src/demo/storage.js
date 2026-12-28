import { fileType } from "../utils/files.js";
import { sizeOf } from "./trash.js";

const categories = {
  Video: "Videos",
  Image: "Photos",
  Archive: "Archives",
  PDF: "Documents",
  Document: "Documents",
  Text: "Documents",
  Spreadsheet: "Documents",
  Audio: "Audio",
};
export function storageCategory(item) {
  return categories[fileType(item)] ?? "Other";
}

// The supplied totals, adjusted for what has been trashed, restored or deleted since.
export function storageAfter(storage, supplied, resolved) {
  if (!storage) return null;
  const live = new Set(resolved.live.map((item) => item.id));
  const breakdown = storage.breakdown?.map(({ type, bytes }) => {
    const ofType = (list) => sizeOf(list.filter((item) => storageCategory(item) === type));
    const left = ofType(supplied.items.filter((item) => !live.has(item.id)));
    const back = ofType(supplied.trash.filter((item) => live.has(item.id)));
    return { type, bytes: bytes - left + back };
  });
  return {
    used: storage.used - sizeOf(resolved.gone),
    total: storage.total,
    breakdown: breakdown && [...breakdown, { type: "Trash", bytes: sizeOf(resolved.inTrash) }],
  };
}
