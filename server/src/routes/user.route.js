import { Router } from "express";
import {
  contentHandler,
  storageHandler,
  trashedContentHandler,
} from "../controllers/contents.controller.js";
import { handleGetUser } from "../controllers/user.controller.js";
import { devUser } from "../middleware/devUser.js";
import { fileRouter } from "./files.route.js";
import { folderRouter } from "./folders.route.js";

export const userRouter = Router();

userRouter.use(devUser);
userRouter.get("/me", handleGetUser);
userRouter.get("/contents", contentHandler);
userRouter.use("/folders", folderRouter);
userRouter.use("/files", fileRouter);
userRouter.get("/trash", trashedContentHandler);
userRouter.get("/storage", storageHandler);
