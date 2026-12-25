import { Router } from "express";
import { contentHandler } from "../controllers/contents.controller.js";
import { devUser } from "../middleware/devUser.js";

export const userRouter = Router();

userRouter.use(devUser);
userRouter.get("/contents", contentHandler);
userRouter.get("/folder/create");
