import { getPool } from "../config/db.js";

export const createFolder = async (folderName, userId, parentFolder) => {
  const query = `
    INSERT INTO public.folders (
      owned_by,
      parent_folder_id,
      folder_name
    ) VALUES ($1, $2, $3)
     RETURNING *;
  `;

  const result = await getPool().query(query, [userId, parentFolder, folderName]);

  return result.rows[0];
};
