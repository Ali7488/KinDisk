import { Router } from "express";
import {
  handleFolderCreation,
  handleFolderMove,
  handleFolderRename,
  handleFolderRestore,
  handleFolderTrash,
} from "../controllers/folders.controller.js";
import { validate, validateId } from "../middleware/validate.js";
import {
  folderCreationSchema,
  folderMoveSchema,
  folderRenameSchema,
  folderRestoreSchema,
} from "../schemas/folders.schema.js";

export const folderRouter = Router();
folderRouter.param("folderId", validateId);
folderRouter.post("/", validate(folderCreationSchema), handleFolderCreation);
folderRouter.patch("/:folderId", validate(folderRenameSchema), handleFolderRename);
folderRouter.patch("/:folderId/parent", validate(folderMoveSchema), handleFolderMove);
folderRouter.post("/:folderId/trash", handleFolderTrash);
folderRouter.post("/:folderId/restore", validate(folderRestoreSchema), handleFolderRestore);
