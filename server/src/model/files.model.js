import { getPool } from "../config/db.js";

export const renameFile = async (fileName, fileId, userId, db = getPool()) => {
  const query = `
    UPDATE public.files
    SET original_name = $1
    WHERE file_id = $2 AND owner_id = $3
    RETURNING file_id, original_name AS file_name, folder_id AS files_parent;
  `;

  const result = await db.query(query, [fileName, fileId, userId]);

  return result.rows[0];
};

export const moveFile = async (folderId, fileId, userId, db = getPool()) => {
  const query = `
    UPDATE public.files
    SET folder_id = $1
    WHERE file_id = $2 AND owner_id = $3
    RETURNING file_id, folder_id AS files_parent;

  `;

  const result = await db.query(query, [folderId, fileId, userId]);

  return result.rows[0];
};
