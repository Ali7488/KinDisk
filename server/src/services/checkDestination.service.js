import { getFolder } from "../model/folders.model.js";
import { isInTrashedFolder } from "../model/trash.model.js";
import { HttpError } from "../utils/httpError.js";

// This makes sure a folder can be used as a destination, null is the top level
export const checkDestination = async (folderId, userId, db) => {
  if (folderId === null) {
    return;
  }

  const folder = await getFolder(folderId, userId, db);
  if (!folder || (await isInTrashedFolder(folderId, userId, db))) {
    throw new HttpError(404, "Destination folder not found");
  }
};
