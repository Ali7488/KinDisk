import { expect, test } from "vitest";
import { parseContents, parseTrash, toItems } from "./contents.js";

const TREE = {
  folders: [
    {
      folder_id: "f1",
      folder_name: "Projects",
      parent_folder_id: null,
      folders: [
        { folder_id: "f2", folder_name: "2026", parent_folder_id: "f1", folders: [], files: [] },
      ],
      files: [
        {
          file_id: "x1",
          file_name: "plan.pdf",
          files_parent: "f1",
          storage_used: "2048",
          owner_id: "u",
        },
      ],
    },
  ],
  files: [
    { file_id: "x2", file_name: "notes.md", files_parent: null, storage_used: "9007199254740993" },
  ],
};

test("flattens nested folders and files into browser items", () => {
  expect(toItems(TREE)).toEqual([
    { id: "f1", name: "Projects", parent: null, kind: "Folder", createdAt: null, sizeBytes: null },
    { id: "f2", name: "2026", parent: "f1", kind: "Folder", createdAt: null, sizeBytes: null },
    { id: "x1", name: "plan.pdf", parent: "f1", kind: "File", createdAt: null, sizeBytes: 2048 },
    { id: "x2", name: "notes.md", parent: null, kind: "File", createdAt: null, sizeBytes: null },
  ]);
});

test("reads a contents reply and refuses any other shape", () => {
  expect(parseContents(TREE)).toEqual(toItems(TREE));
  for (const data of [null, {}, { folders: [] }])
    expect(() => parseContents(data)).toThrow("unexpected contents format");
});

test("reads the trash newest first, and refuses any other shape", () => {
  const items = parseTrash({
    folders: [{ folder_id: "f1", folder_name: "Old", trashed_at: "2026-12-01T00:00:00Z" }],
    files: [{ file_id: "x1", file_name: "a.md", trashed_at: "2026-12-02T00:00:00Z" }],
  });
  expect(items.map((item) => [item.id, item.deletedAt, item.sizeBytes])).toEqual([
    ["x1", "2026-12-02T00:00:00Z", null],
    ["f1", "2026-12-01T00:00:00Z", null],
  ]);
  expect(() => parseTrash({})).toThrow("unexpected trash format");
});
