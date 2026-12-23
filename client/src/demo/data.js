// Assembles the demo for `yarn demo`. Never imported by the normal app or its production build.
// The invented values are in ./mock: files.js, storage.js, transfers.js and trash.js.
import { toItems } from "../utils/contents.js";
import { previewKind } from "../utils/preview.js";
import { DAY } from "../utils/trash.js";
import { storageCategory } from "../utils/files.js";
import { MY_FILES, SHARED } from "./mock/files.js";
import { BREAKDOWN_ORDER, STORAGE_TOTAL } from "./mock/storage.js";
import { TRANSFERS } from "./mock/transfers.js";
import { TRASH } from "./mock/trash.js";
import image from "./samples/sample.png";
import pdf from "./samples/sample.pdf?url";
import text from "./samples/sample.txt?url";
import audio from "./samples/sample.wav?url";
import video from "./samples/sample.webm?url";

// The demo uses the shape of GET /api/user/contents so it goes through the same toItems mapping.
// Turns the short literals above into the API's nested { folders, files } rows.
function toTree(nodes, prefix, now, parent = null) {
  const tree = { folders: [], files: [] };
  nodes.forEach((node, index) => {
    const id = `${parent ?? prefix}-${index + 1}`;
    if (node.children) {
      tree.folders.push({
        folder_id: id,
        folder_name: node.name,
        parent_folder_id: parent,
        ...toTree(node.children, prefix, now, id),
      });
    } else {
      tree.files.push({
        file_id: id,
        file_name: node.name,
        files_parent: parent,
        storage_used: node.size == null ? null : String(Math.round(node.size)),
        created_at: new Date(now - node.ageDays * DAY).toISOString(),
      });
    }
  });
  return tree;
}

function byCategory(items) {
  const totals = Object.fromEntries(BREAKDOWN_ORDER.map((type) => [type, 0]));
  for (const item of items) {
    if (item.kind !== "Folder") totals[storageCategory(item)] += item.sizeBytes ?? 0;
  }
  return Object.entries(totals).map(([type, bytes]) => ({ type, bytes }));
}

// One original sample stands in for every file of a kind the viewer can show.
const samples = { image, video, audio, pdf, text };
const withSample = (item) =>
  item.kind === "Folder" ? item : { ...item, url: samples[previewKind(item.name)] ?? text };

export function createDemoData(now = Date.now()) {
  const items = toItems(toTree(MY_FILES, "demo", now)).map(withSample);
  const trash = TRASH.map((file, index) => ({
    id: `demo-trash-${index + 1}`,
    name: file.name,
    parent: null,
    kind: "File",
    sizeBytes: Math.round(file.size),
    createdAt: new Date(now - (file.deletedDays + 40) * DAY).toISOString(),
    deletedAt: new Date(now - file.deletedDays * DAY).toISOString(),
  }));
  return {
    trash,
    items,
    sharedItems: toItems(toTree(SHARED, "demo-shared", now)).map(withSample),
    storage: {
      used: [...items, ...trash].reduce((sum, item) => sum + (item.sizeBytes ?? 0), 0),
      total: STORAGE_TOTAL,
      breakdown: byCategory(items),
    },
    transfers: TRANSFERS,
  };
}
