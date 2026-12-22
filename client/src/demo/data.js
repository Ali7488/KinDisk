// Invented demo data for `yarn demo`. Never imported by the normal app or its production build.
// It uses the shape of GET /api/user/contents so the demo goes through the same toItems mapping.
import { toItems } from "../lib/contents.js";

const KB = 1000;
const MB = 1000 * KB;
const GB = 1000 * MB;
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

const file = (name, size, ageDays) => ({ name, size, ageDays });
const folder = (name, ...children) => ({ name, children });

// A numbered run of files, such as a camera roll, with sizes that vary but never change.
function series(count, name, size, ageDays) {
  return Array.from({ length: count }, (_, index) =>
    file(
      name(String(index + 1).padStart(3, "0")),
      Math.round(size * (0.7 + ((index * 37) % 60) / 100)),
      ageDays + index * 0.02,
    ),
  );
}

const MY_FILES = [
  folder(
    "Documents",
    folder(
      "Home",
      file("Apartment lease.pdf", 1.8 * MB, 212),
      file("Appliance warranties.pdf", 4.1 * MB, 180),
      file("Moving checklist.md", 3.2 * KB, 215),
      file("Paint colours.txt", 640, 96),
      file("Renter insurance.pdf", 920 * KB, 201),
    ),
    folder(
      "Budget",
      file("Budget 2025.xlsx", 88 * KB, 356),
      file("Budget 2026.xlsx", 102 * KB, 2),
      file("Grocery prices.csv", 14 * KB, 11),
      folder("Receipts", ...series(24, (n) => `receipt-${n}.pdf`, 210 * KB, 20)),
    ),
    folder(
      "Recipes",
      file("Flatbread.md", 2.1 * KB, 64),
      file("Lentil soup.md", 1.7 * KB, 40),
      file("Sunday pancakes.md", 1.2 * KB, 9),
      file("Family cookbook scan.pdf", 46 * MB, 300),
    ),
    file("Emergency contacts.docx", 24 * KB, 130),
    file("Reading list.md", 5.4 * KB, 1),
    file("notes.md", 2.6 * KB, 5),
  ),
  folder(
    "Photos",
    folder("2025 Lake weekend", ...series(48, (n) => `LAKE_${n}.jpg`, 4.6 * MB, 490)),
    folder("2026 Prairie road trip", ...series(72, (n) => `ROAD_${n}.jpg`, 5.2 * MB, 150)),
    folder("Scans", ...series(12, (n) => `scan-${n}.png`, 9 * MB, 260)),
    file("Album cover draft.svg", 38 * KB, 33),
    file("Garden in July.webp", 1.9 * MB, 158),
  ),
  folder(
    "Projects",
    folder(
      "Weather station",
      folder(
        "firmware",
        file("main.py", 12 * KB, 6),
        file("sensors.py", 7.5 * KB, 6),
        file("config.json", 900, 14),
      ),
      folder("readings", ...series(14, (n) => `readings-week-${n}.csv`, 340 * KB, 7)),
      file("Wiring diagram.svg", 61 * KB, 45),
      file("Parts list.ods", 19 * KB, 52),
      file("notes.md", 4.8 * KB, 6),
    ),
    folder(
      "Bookshelf build",
      file("Cut list.xlsx", 31 * KB, 88),
      file("Shelf model.step", 2.7 * MB, 90),
      file("Timelapse.mp4", 780 * MB, 84),
      file("notes.md", 1.1 * KB, 86),
    ),
    folder("Ideas"),
    file("site-backup.tar.gz", 1.4 * GB, 27),
  ),
  folder(
    "Music",
    folder("Practice recordings", ...series(16, (n) => `practice-${n}.flac`, 38 * MB, 18)),
    file("Metronome 90 bpm.mp3", 2.4 * MB, 200),
    file("Rain loop.wav", 52 * MB, 143),
  ),
  folder(
    "Videos",
    file("Kitchen timelapse.webm", 412 * MB, 70),
    file("Skating lesson.mov", 2.3 * GB, 16),
    file("Snow day.mp4", 1.1 * GB, 12),
  ),
  folder(
    "Backups",
    file("laptop-2026-10.zip", 38 * GB, 60),
    file("laptop-2026-11.zip", 41 * GB, 30),
    file("phone-export.7z", 12.6 * GB, 44),
  ),
  file(
    "A deliberately long file name that shows how the browser wraps text instead of cutting it off, version 3 final.docx",
    76 * KB,
    3,
  ),
  file("Getting started.md", 1.5 * KB, 365),
  file("Meeting recording.m4a", 64 * MB, 0.2),
  file("Presentation draft.odt", 340 * KB, 0.05),
  file("query.sql", 2.2 * KB, 8),
  file("unknown-format.bin", null, 400),
];

const SHARED = [
  folder(
    "Cabin trip planning",
    file("Driving directions.pdf", 640 * KB, 4),
    file("Meal plan.xlsx", 22 * KB, 3),
    file("Packing list.md", 1.9 * KB, 2),
    folder("Cabin photos", ...series(9, (n) => `cabin-${n}.jpg`, 3.4 * MB, 10)),
  ),
  folder(
    "Book club",
    file("Schedule.csv", 3 * KB, 21),
    file("Discussion questions.docx", 28 * KB, 13),
  ),
  file("Group photo.png", 7.7 * MB, 25),
  file("Neighbourhood map.pdf", 2.2 * MB, 74),
];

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

export function createDemoData(now = Date.now()) {
  const items = toItems(toTree(MY_FILES, "demo", now));
  return {
    items,
    sharedItems: toItems(toTree(SHARED, "demo-shared", now)),
    storage: {
      used: items.reduce((sum, item) => sum + (item.sizeBytes ?? 0), 0),
      total: 250 * GB,
    },
    transfers: [
      {
        id: "demo-upload",
        name: "Snow day, second camera.mp4",
        direction: "upload",
        completedBytes: 640 * MB,
        totalBytes: 1.6 * GB,
        status: "Demo, not moving",
      },
      {
        id: "demo-download",
        name: "site-backup.tar.gz",
        direction: "download",
        completedBytes: null,
        totalBytes: null,
        status: "Demo, not moving",
      },
    ],
  };
}
