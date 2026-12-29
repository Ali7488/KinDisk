import { getUser } from "../model/user.model.js";
import { HttpError } from "../utils/httpError.js";

export const handleGetUser = async (req, res) => {
  const user = await getUser(req.user.user_id);
  if (!user) {
    throw new HttpError(404, "User not found");
  }

  res.status(200).json(user);
};
