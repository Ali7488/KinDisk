import { getUserStorage } from "../model/get_content.model.js";
import { getTrashedContent } from "../model/trash.model.js";
import { getUserContent } from "../services/getUserContent.service.js";

export const contentHandler = async (req, res) => {
  const userContent = await getUserContent(req.user.user_id);
  res.status(200).json(userContent);
};

export const trashedContentHandler = async (req, res) => {
  const userTrash = await getTrashedContent(req.user.user_id);

  res.status(200).json(userTrash);
};

export const storageHandler = async (req, res) => {
  const userStorage = await getUserStorage(req.user.user_id);

  res.status(200).json(userStorage);
};
