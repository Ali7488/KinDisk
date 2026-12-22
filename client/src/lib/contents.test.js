import { afterEach, expect, test, vi } from "vitest";
import { CONTENTS_URL, fetchContents, toItems } from "./contents.js";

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

afterEach(() => vi.unstubAllGlobals());

test("flattens nested folders and files into browser items", () => {
  expect(toItems(TREE)).toEqual([
    { id: "f1", name: "Projects", parent: null, kind: "Folder", createdAt: null, sizeBytes: null },
    { id: "f2", name: "2026", parent: "f1", kind: "Folder", createdAt: null, sizeBytes: null },
    { id: "x1", name: "plan.pdf", parent: "f1", kind: "File", createdAt: null, sizeBytes: 2048 },
    // Beyond Number.MAX_SAFE_INTEGER, size is unknown rather than rounded.
    { id: "x2", name: "notes.md", parent: null, kind: "File", createdAt: null, sizeBytes: null },
  ]);
});

test("fetches the contents endpoint and maps the response", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => ({ folders: [], files: TREE.files }) })),
  );
  const items = await fetchContents();
  expect(fetch).toHaveBeenCalledWith(CONTENTS_URL, { signal: undefined });
  expect(items.map((item) => item.id)).toEqual(["x2"]);
});

test("rejects HTTP errors and unexpected shapes", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: false, status: 500 })),
  );
  await expect(fetchContents()).rejects.toThrow("Request failed (HTTP 500).");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: true, json: async () => ({}) })),
  );
  await expect(fetchContents()).rejects.toThrow("unexpected contents format");
});

test("explains an unreachable server and a reply that is not JSON", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    }),
  );
  await expect(fetchContents()).rejects.toThrow("The server could not be reached.");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => {
        throw new SyntaxError("Unexpected token '<'");
      },
    })),
  );
  await expect(fetchContents()).rejects.toThrow("unexpected contents format");
});
