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

// This makes a user's folder moves wait for each other, until the transaction ends
export const lockUser = async (userId, db) => {
  await db.query("SELECT user_id FROM Users WHERE user_id = $1 FOR UPDATE", [userId]);
};

export const setPasswordHash = async (username, hash, db = getPool()) => {
  const query = `
    UPDATE Users
    SET password_hash = $2
    WHERE username = $1
  `;

  const result = await db.query(query, [username, hash]);

  return result.rowCount;
};
