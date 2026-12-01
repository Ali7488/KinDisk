import { pool } from "../config/db.js";
import { logger } from "../utils/logger.js";

//! This is a temporary solution until proper multi user is added
export const getUserId = async () => {
  const sql = `SELECT user_id FROM public.users WHERE username = 'Mohannad'`;
  const result = await pool.query(sql);
  const userId = result.rows[0]?.user_id;

  if (!userId) {
    throw new Error("Development User Missing");
  }
  logger.info(userId);
  return userId;
};
