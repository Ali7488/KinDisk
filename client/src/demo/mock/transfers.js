// The frozen upload and download shown in the Transfers panel.
import { GB, MB } from "./units.js";

export const TRANSFERS = [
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
];
