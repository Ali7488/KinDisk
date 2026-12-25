import { Router } from "express";
import { handleFileRename } from "../controllers/files.controller.js";

export const fileRouter = Router();
fileRouter.patch("/:fileId", handleFileRename);
fileRouter.patch("/:fileId/folder");
