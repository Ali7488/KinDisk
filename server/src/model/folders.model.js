import { getPool } from "../config/db.js";

export const createFolder = async (folderName, userId, parentFolder) => {
  const query = `
    INSERT INTO public.folders (
      owned_by,
      parent_folder_id,
      folder_name
    ) VALUES ($1, $2, $3)
     RETURNING folder_id, folder_name, parent_folder_id;
  `;

  const result = await getPool().query(query, [userId, parentFolder, folderName]);

  return result.rows[0];
};

export const renameFolder = async (folderName, folderId, userId) => {
  const query = `
    UPDATE public.folders
    SET folder_name = $1
    WHERE folder_id = $2 AND owned_by = $3
    RETURNING folder_id, folder_name, parent_folder_id;
  `;

  const result = await getPool().query(query, [folderName, folderId, userId]);

  return result.rows[0];
};
