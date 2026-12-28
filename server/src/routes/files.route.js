import { Router } from "express";
import {
  handleFileMove,
  handleFileRename,
  handleFileTrash,
} from "../controllers/files.controller.js";

export const fileRouter = Router();
fileRouter.patch("/:fileId", handleFileRename);
fileRouter.patch("/:fileId/folder", handleFileMove);
fileRouter.post("/:fileId/trash", handleFileTrash);
