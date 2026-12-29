import { createFolder, renameFolder } from "../model/folders.model.js";
import { moveFolderToTrash, restoreFolder } from "../model/trash.model.js";
import { checkDestination } from "../services/checkDestination.service.js";
import { HttpError } from "../utils/httpError.js";
import { logger } from "../utils/logger.js";

export const handleFolderCreation = async (req, res) => {
  const { folder_name, parent_folder_id = null } = req.body;

  await checkDestination(parent_folder_id, req.user.user_id);

  const folder = await createFolder(folder_name, req.user.user_id, parent_folder_id);

  if (!folder) {
    throw new HttpError(500, "Folder creation failed");
  }
  logger.debug("Folder created", { folder_id: folder.folder_id });

  res.status(201).json(folder);
};

export const handleFolderRename = async (req, res) => {
  const { folder_name } = req.body;
  const { folderId } = req.params;

  const renamedFolder = await renameFolder(folder_name, folderId, req.user.user_id);
  if (!renamedFolder) {
    throw new HttpError(404, "Folder not found");
  }

  res.status(200).json(renamedFolder);
};

export const handleFolderTrash = async (req, res) => {
  const { folderId } = req.params;

  const result = await moveFolderToTrash(folderId, req.user.user_id);
  if (!result) {
    throw new HttpError(404, "Folder not found");
  }

  res.status(200).json(result);
};

export const handleFolderRestore = async (req, res) => {
  const { folderId } = req.params;

  const result = await restoreFolder(folderId, req.user.user_id);
  if (!result) {
    throw new HttpError(404, "Folder not found");
  }

  res.status(200).json(result);
};
