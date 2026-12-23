// The demo quota, and the order of the storage breakdown.
// The used figure is added up from the files in files.js, so the two always agree.
import { GB } from "./units.js";

export const STORAGE_TOTAL = 15 * GB;

export const BREAKDOWN_ORDER = ["Videos", "Photos", "Archives", "Documents", "Audio", "Other"];
