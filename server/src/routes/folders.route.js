import { Router } from "express";
import {
  handleFolderCreation,
  handleFolderMove,
  handleFolderRename,
  handleFolderRestore,
  handleFolderTrash,
} from "../controllers/folders.controller.js";
import { validate } from "../middleware/validate.js";
import { folderMoveSchema } from "../schemas/folders.schema.js";

export const folderRouter = Router();
folderRouter.post("/", handleFolderCreation);
folderRouter.patch("/:folderId", handleFolderRename);
folderRouter.patch("/:folderId/parent", validate(folderMoveSchema), handleFolderMove);
folderRouter.post("/:folderId/trash", handleFolderTrash);
folderRouter.post("/:folderId/restore", handleFolderRestore);
