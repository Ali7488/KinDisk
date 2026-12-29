import { getPool } from "../config/db.js";

export const getUserFolders = async (userId, db = getPool()) => {
  const sql = `SELECT folder.folder_id, folder.folder_name,folder.parent_folder_id
              FROM public.folders AS folder
              WHERE folder.owner_id = $1 AND trashed_at IS NULL
              ORDER BY folder.folder_name ASC;`;
  const folders = await db.query(sql, [userId]);
  return folders.rows;
};

export const getUserFiles = async (userId, db = getPool()) => {
  const sql = `SELECT files.file_id, files.original_name AS file_name,
               files.folder_id  AS files_parent,
               files.size_bytes AS storage_used, files.owner_id, files.created_at
               FROM public.files AS files
               WHERE files.owner_id = $1 AND trashed_at IS NULL
               ORDER BY files_parent, file_name;`;

  const files = await db.query(sql, [userId]);
  return files.rows;
};

// Trashed files are counted too, since they still take up space
export const getUserStorage = async (userId, db = getPool()) => {
  const sql = `SELECT COALESCE(SUM(size_bytes), 0) AS bytes_used
               FROM public.files
               WHERE owner_id = $1;`;

  const result = await db.query(sql, [userId]);

  // pg returns SUM as a string
  return Number(result.rows[0].bytes_used);
};
