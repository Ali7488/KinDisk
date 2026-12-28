import { getPool } from "../config/db.js";

export const moveFileToTrash = async (fileId, userId) => {
  const query = `
    UPDATE Files
    SET trashed_at = NOW()
    WHERE file_id = $1 AND owner_id = $2 AND trashed_at is NULL
    RETURNING file_id, trashed_at;
  `;

  const result = await getPool().query(query, [fileId, userId]);

  return result.rows[0];
};

export const moveFolderToTrash = async (folderId, userId) => {
  const query = `
    UPDATE Folders
    SET trashed_at = NOW()
    WHERE folder_id = $1 AND owner_id = $2 AND trashed_at is NULL
    RETURNING folder_id, trashed_at;
  `;

  const result = await getPool().query(query, [folderId, userId]);

  return result.rows[0];
};
