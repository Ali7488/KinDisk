import { getUserContent } from "../services/getUserContent.service.js";

export const contentHandler = async (req, res) => {
  const userContent = await getUserContent(req.user.user_id);
  res.status(200).json(userContent);
};
