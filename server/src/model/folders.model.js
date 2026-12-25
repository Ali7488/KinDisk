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

export const renameFolder = async (folderName, folderId, _userId) => {
  // No ownership validation as of now until multi-user is supported
  const query = `
    UPDATE public.folders
    SET folder_name = $1
    WHERE folder_id = $2
    RETURNING *;
  `;

  const result = await getPool().query(query, [folderName, folderId]);

  return result.rows[0];
};
