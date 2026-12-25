import { Router } from "express";
import { handleFolderCreation, handleFolderRename } from "../controllers/folders.controller.js";

export const folderRouter = Router();
folderRouter.post("/", handleFolderCreation);
folderRouter.patch("/:folderid", handleFolderRename);
