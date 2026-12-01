import { pool } from "../config/db.js";
import { getUserId } from "./get_dev_user.js";

export const getUserFolders = async (id) => {
  const userId = id ?? (await getUserId());

  const sql = `SELECT folder.folder_id, folder.folder_name,folder.parent_folder_id
              FROM public.folders AS folder
              WHERE folder.owned_by = $1
              ORDER BY folder.folder_name ASC;`;
  const folders = await pool.query(sql, [userId]);
  return folders.rows;
};

export const getUserFiles = async (id) => {
  const userId = id ?? (await getUserId());

  const sql = `SELECT files.file_id, files.original_name AS file_name,
               files.folder_id  AS files_parent,
               files.size_bytes AS storage_used, files.owner_id
               FROM public.files AS files
               WHERE files.owner_id = $1
               ORDER BY files_parent;`;

  const files = await pool.query(sql, [userId]);
  return files.rows;
};
