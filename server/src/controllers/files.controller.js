import { getPool } from "../config/db.js";
import { moveFile, renameFile } from "../model/files.model.js";
import { hasTrashedAncestor, moveFileToTrash, restoreFile } from "../model/trash.model.js";
import { checkDestination } from "../services/checkDestination.service.js";
import { HttpError } from "../utils/httpError.js";

export const handleFileRename = async (req, res) => {
  const { file_name } = req.body;
  const { fileId } = req.params;

  const renamedFile = await renameFile(file_name, fileId, req.user.user_id);
  if (!renamedFile) {
    throw new HttpError(404, "File not found");
  }

  res.status(200).json(renamedFile);
};

export const handleFileMove = async (req, res) => {
  const { folder_id } = req.body;
  const { fileId } = req.params;

  await checkDestination(folder_id, req.user.user_id);

  const result = await moveFile(folder_id, fileId, req.user.user_id);

  if (!result) {
    throw new HttpError(404, "File not found");
  }

  res.status(200).json(result);
};

export const handleFileTrash = async (req, res) => {
  const { fileId } = req.params;

  const result = await moveFileToTrash(fileId, req.user.user_id);
  if (!result) {
    throw new HttpError(404, "File not found");
  }

  res.status(200).json(result);
};

export const handleFileRestore = async (req, res) => {
  const { fileId } = req.params;
  const { destination_folder_id } = req.body ?? {};

  if (destination_folder_id === undefined) {
    const hasAncestor = await hasTrashedAncestor(fileId, req.user.user_id);

    // Request the client to choose a destination folder to avoid the conflict
    if (hasAncestor) {
      throw new HttpError(409, "Trashed File contains an ancestor, choose a destination first.");
    }

    const result = await restoreFile(fileId, req.user.user_id);
    if (!result) {
      throw new HttpError(404, "File not found");
    }
    res.status(200).json(result);
    return;
  }

  const client = await getPool().connect();

  try {
    await checkDestination(destination_folder_id, req.user.user_id, client);

    await client.query("BEGIN");
    const restored = await restoreFile(fileId, req.user.user_id, client);
    if (!restored) {
      throw new HttpError(404, "File not found");
    }
    const result = await moveFile(destination_folder_id, fileId, req.user.user_id, client);

    await client.query("COMMIT");

    res.status(200).json(result);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
