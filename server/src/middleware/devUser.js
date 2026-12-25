import { getDevUserId } from "../model/get_dev_user.js";

// Temporary: stands in for the session until login exists. Handlers read req.user only.
export async function devUser(req, _res, next) {
  req.user = { user_id: await getDevUserId() };
  next();
}
