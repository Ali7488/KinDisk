import { expect, test } from "vitest";
import { capacity, formatBytes, formatTimestamp } from "./format.js";
import { fileType, itemPath, searchItems, validateName } from "./files.js";

test.each([
  [20, 100, 80, 20, 0],
  [99, 100, 1, 99, 0],
  [100, 100, 0, 100, 0],
  [130, 100, 0, 100, 30],
])("capacity handles %s/%s", (used, total, free, percent, over) =>
  expect(capacity(used, total)).toEqual({ known: true, used, total, free, percent, over }),
);
test.each([
  [null, null],
  [-1, 100],
  [NaN, 100],
  [10, 0],
  [10, -1],
  [Infinity, 100],
  [10, Infinity],
  ["1", 100],
])("capacity is unknown for invalid %s/%s", (used, total) =>
  expect(capacity(used, total).known).toBe(false),
);
test("byte formatting uses decimal units and preserves unknown", () => {
  expect(formatBytes(0)).toBe("0 B");
  expect(formatBytes(0.5)).toBe("1 B");
  expect(formatBytes(1500000)).toBe("1.5 MB");
  expect(formatBytes(null)).toBe("—");
});
test("timestamp formatting supports invalid, future, elapsed and 12/24-hour exact output", () => {
  const now = Date.parse("2026-12-06T15:30:00Z");
  expect(formatTimestamp(null)).toBe("—");
  expect(formatTimestamp("invalid")).toBe("—");
  expect(formatTimestamp(now + 60000, { now })).toBe("Just now");
  expect(formatTimestamp(now - 7200000, { now })).toBe("2 hours ago");
  expect(formatTimestamp(now, { style: "exact", clock: "12", timeZone: "UTC" })).toContain(
    "3:30 PM",
  );
  expect(formatTimestamp(now, { style: "exact", clock: "24", timeZone: "UTC" })).toContain("15:30");
});
test("filename search covers the complete loaded tree with path disambiguation and cycle safety", () => {
  const items = [
    { id: "a", name: "Alpha", parent: null, kind: "Folder" },
    { id: "b", name: "Beta", parent: null, kind: "Folder" },
    { id: "1", name: "NOTES.md", parent: "a" },
    { id: "2", name: "notes.md", parent: "b" },
  ];
  expect(searchItems(items, "notes")).toHaveLength(2);
  expect(itemPath(items[2], items)).toBe("My files / Alpha");
  expect(itemPath(items[3], items)).toBe("My files / Beta");
  expect(
    itemPath({ id: "loop", parent: "loop" }, [{ id: "loop", parent: "loop", name: "Loop" }]),
  ).toBe("My files");
});
test.each([
  ["BOOK.PDF", "PDF"],
  ["photo.JPG", "Image"],
  ["track.FLAC", "Audio"],
  ["film.mp4", "Video"],
  ["data.XLSX", "Spreadsheet"],
  ["source.jsx", "Code"],
  ["backup.zip", "Archive"],
  ["unknown.abc", "File"],
])("recognizes original icon category for %s", (name, type) =>
  expect(fileType({ name })).toBe(type),
);
test("name validation rejects traversal, control characters and extensionless files", () => {
  for (const name of ["", ".", "..", "a/b", "a\\b", "a\n", "a".repeat(121)])
    expect(validateName(name, "Folder")).not.toBe("");
  expect(validateName("notes", "File")).not.toBe("");
  expect(validateName("notes.md", "File")).toBe("");
});
