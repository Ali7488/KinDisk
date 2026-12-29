import { getPool } from "../config/db.js";

export const getFolder = async (folderId, userId, db = getPool()) => {
  const query = `
    SELECT folder_id, folder_name, parent_folder_id
    FROM Folders
    WHERE folder_id = $1 AND owner_id = $2;
  `;

  const result = await db.query(query, [folderId, userId]);

  return result.rows[0];
};

export const createFolder = async (folderName, userId, parentFolder, db = getPool()) => {
  const query = `
    INSERT INTO public.folders (
      owner_id,
      parent_folder_id,
      folder_name
    ) VALUES ($1, $2, $3)
     RETURNING folder_id, folder_name, parent_folder_id;
  `;

  const result = await db.query(query, [userId, parentFolder, folderName]);

  return result.rows[0];
};

export const renameFolder = async (folderName, folderId, userId, db = getPool()) => {
  const query = `
    UPDATE public.folders
    SET folder_name = $1
    WHERE folder_id = $2 AND owner_id = $3
    RETURNING folder_id, folder_name, parent_folder_id;
  `;

  const result = await db.query(query, [folderName, folderId, userId]);

  return result.rows[0];
};

export const moveFolder = async (parentFolder, folderId, userId, db = getPool()) => {
  const query = `
    UPDATE public.folders
    SET parent_folder_id = $1
    WHERE folder_id = $2 AND owner_id = $3 AND trashed_at IS NULL
    RETURNING folder_id, parent_folder_id;
  `;

  const result = await db.query(query, [parentFolder, folderId, userId]);

  return result.rows[0];
};

// This function checks whether the destination is the folder itself, or somewhere inside it
export const isInsideFolder = async (destinationId, folderId, userId, db = getPool()) => {
  const query = `
    WITH RECURSIVE chain AS (
    SELECT folder_id, parent_folder_id
    FROM Folders
    WHERE folder_id = $1 AND owner_id = $3

    UNION ALL

    SELECT parent.folder_id, parent.parent_folder_id
    FROM Folders AS parent
    JOIN chain ON parent.folder_id = chain.parent_folder_id
    )
    SELECT folder_id
    FROM chain
    WHERE folder_id = $2;
  `;

  const result = await db.query(query, [destinationId, folderId, userId]);

  return result.rows.length > 0;
};
