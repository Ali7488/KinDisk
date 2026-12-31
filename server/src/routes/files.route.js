import { Router } from "express";
import {
  handleFileMove,
  handleFileRename,
  handleFileRestore,
  handleFileTrash,
} from "../controllers/files.controller.js";
import { validate, validateId } from "../middleware/validate.js";
import { fileMoveSchema, fileRenameSchema, fileRestoreSchema } from "../schemas/files.schema.js";

export const fileRouter = Router();
fileRouter.param("fileId", validateId);
fileRouter.patch("/:fileId", validate(fileRenameSchema), handleFileRename);
fileRouter.patch("/:fileId/folder", validate(fileMoveSchema), handleFileMove);
fileRouter.post("/:fileId/trash", handleFileTrash);
fileRouter.post("/:fileId/restore", validate(fileRestoreSchema), handleFileRestore);
