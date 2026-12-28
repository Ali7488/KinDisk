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

export const getTrashedContent = async (userId) => {
  const fileQuery = `
    SELECT file_id, original_name AS file_name, folder_id AS files_parent, trashed_at
    FROM Files
    WHERE owner_id = $1 AND trashed_at IS NOT NULL;
  `;

  const folderQuery = `
    SELECT folder_id, folder_name, parent_folder_id, trashed_at
    FROM Folders
    WHERE owner_id = $1 AND trashed_at IS NOT NULL;
  `;

  const pool = getPool();
  const [folders, files] = await Promise.all([
    pool.query(folderQuery, [userId]),
    pool.query(fileQuery, [userId]),
  ]);

  return { folders: folders.rows, files: files.rows };
};

export const restoreFile = async (fileId, userId) => {
  const query = `
    UPDATE Files
    SET trashed_at = NULL
    WHERE file_id = $1 AND owner_id = $2 AND trashed_at IS NOT NULL
    RETURNING file_id, trashed_at;
  `;

  const result = await getPool().query(query, [fileId, userId]);

  return result.rows[0];
};

export const restoreFolder = async (folderId, userId) => {
  const query = `
    UPDATE Folders
    SET trashed_at = NULL
    WHERE folder_id = $1 AND owner_id = $2 AND trashed_at IS NOT NULL
    RETURNING folder_id, trashed_at;
  `;

  const result = await getPool().query(query, [folderId, userId]);

  return result.rows[0];
};
