import { Router } from "express";
import { contentHandler } from "../controllers/contents.controller.js";
import { handleFolderCreation } from "../controllers/folders.controller.js";
import { devUser } from "../middleware/devUser.js";

export const userRouter = Router();

userRouter.use(devUser);
userRouter.get("/contents", contentHandler);
userRouter.post("/folders", handleFolderCreation);
