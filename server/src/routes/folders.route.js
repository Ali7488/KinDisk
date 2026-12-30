import { Router } from "express";
import { validate } from "zod";
import {
  handleFolderCreation,
  handleFolderMove,
  handleFolderRename,
  handleFolderRestore,
  handleFolderTrash,
} from "../controllers/folders.controller.js";
import { folderMoveSchema } from "../schemas/folders.schema.js";

export const folderRouter = Router();
folderRouter.post("/", handleFolderCreation);
folderRouter.patch("/:folderId", validate(folderMoveSchema), handleFolderRename);
folderRouter.patch("/:folderId/parent", handleFolderMove);
folderRouter.post("/:folderId/trash", handleFolderTrash);
folderRouter.post("/:folderId/restore", handleFolderRestore);
