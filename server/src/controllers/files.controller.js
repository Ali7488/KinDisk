import { moveFile, renameFile } from "../model/files.model.js";
import { moveFileToTrash, restoreFile } from "../model/trash.model.js";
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

  const result = await restoreFile(fileId, req.user.user_id);
  if (!result) {
    throw new HttpError(404, "File not found");
  }

  res.status(200).json(result);
};
