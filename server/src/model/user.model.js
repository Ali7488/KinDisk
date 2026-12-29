import { getPool } from "../config/db.js";

export const getUser = async (userId, db = getPool()) => {
  const query = `
    SELECT user_id, username
    FROM Users
    WHERE user_id = $1;
  `;

  const result = await db.query(query, [userId]);

  return result.rows[0];
};
