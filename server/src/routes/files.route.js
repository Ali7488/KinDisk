import { Router } from "express";
import { handleFileMove, handleFileRename } from "../controllers/files.controller.js";
import { handleFileTrash } from "../model/trash.model.js";

export const fileRouter = Router();
fileRouter.patch("/:fileId", handleFileRename);
fileRouter.patch("/:fileId/folder", handleFileMove);
fileRouter.post("/:fileId/trash", handleFileTrash);
