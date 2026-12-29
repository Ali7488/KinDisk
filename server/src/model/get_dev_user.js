import { getPool } from "../config/db.js";

//! This is a temporary solution until proper multi user is added
export const getDevUserId = async (db = getPool()) => {
  const sql = `SELECT user_id FROM public.users WHERE username = 'Mohannad'`;
  const result = await db.query(sql);
  const userId = result.rows[0]?.user_id;

  if (!userId) {
    throw new Error("Development User Missing");
  }
  return userId;
};
