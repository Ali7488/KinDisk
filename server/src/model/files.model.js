import { getPool } from "../config/db.js";

export const renameFile = async (fileName, fileId, userId) => {
  const query = `
    UPDATE public.files
    SET original_name = $1
    WHERE file_id = $2 AND owner_id = $3
    RETURNING file_id, original_name AS file_name, folder_id AS files_parent;
  `;

  const result = await getPool().query(query, [fileName, fileId, userId]);

  return result.rows[0];
};
