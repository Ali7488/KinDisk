import { getPool } from "../config/db.js";
import {
  createFolder,
  getFolder,
  isInsideFolder,
  moveFolder,
  renameFolder,
} from "../model/folders.model.js";
import {
  isInTrashedFolder,
  moveFolderToTrash,
  restoreFolder,
  restoreFolderContents,
} from "../model/trash.model.js";
import { lockUser } from "../model/user.model.js";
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

export const handleFolderMove = async (req, res) => {
  const { parent_folder_id } = req.body;
  const { folderId } = req.params;

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    await lockUser(req.user.user_id, client);
    await checkDestination(parent_folder_id, req.user.user_id, client);

    if (await isInsideFolder(parent_folder_id, folderId, req.user.user_id, client)) {
      throw new HttpError(409, "A folder cannot be moved into itself or a folder inside it");
    }

    const result = await moveFolder(parent_folder_id, folderId, req.user.user_id, client);
    if (!result) {
      throw new HttpError(404, "Folder not found");
    }

    await client.query("COMMIT");

    res.status(200).json(result);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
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
  const { destination_folder_id } = req.body ?? {};

  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    if (destination_folder_id === undefined) {
      const folder = await getFolder(folderId, req.user.user_id, client);

      // The folder itself is trashed, so the check starts from its parent
      if (await isInTrashedFolder(folder?.parent_folder_id, req.user.user_id, client)) {
        throw new HttpError(409, "The parent folder is in the trash, choose a destination first.");
      }
    } else {
      await checkDestination(destination_folder_id, req.user.user_id, client);
    }

    let result = await restoreFolder(folderId, req.user.user_id, client);
    if (!result) {
      throw new HttpError(404, "Folder not found");
    }
    await restoreFolderContents(folderId, req.user.user_id, client);

    if (destination_folder_id !== undefined) {
      result = await moveFolder(destination_folder_id, folderId, req.user.user_id, client);
    }

    await client.query("COMMIT");

    res.status(200).json(result);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
