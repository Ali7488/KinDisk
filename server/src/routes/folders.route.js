import { Router } from "express";
import {
  handleFolderCreation,
  handleFolderRename,
  handleFolderRestore,
  handleFolderTrash,
} from "../controllers/folders.controller.js";

export const folderRouter = Router();
folderRouter.post("/", handleFolderCreation);
folderRouter.patch("/:folderId", handleFolderRename);
folderRouter.post("/:folderId/trash", handleFolderTrash);
folderRouter.post("/:folderId/restore", handleFolderRestore);
