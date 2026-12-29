import { getPool } from "../config/db.js";

export const moveFileToTrash = async (fileId, userId, db = getPool()) => {
  const query = `
    UPDATE Files
    SET trashed_at = NOW()
    WHERE file_id = $1 AND owner_id = $2 AND trashed_at is NULL
    RETURNING file_id, trashed_at;
  `;

  const result = await db.query(query, [fileId, userId]);

  return result.rows[0];
};

export const moveFolderToTrash = async (folderId, userId, db = getPool()) => {
  const query = `
    UPDATE Folders
    SET trashed_at = NOW()
    WHERE folder_id = $1 AND owner_id = $2 AND trashed_at is NULL
    RETURNING folder_id, trashed_at;
  `;

  const result = await db.query(query, [folderId, userId]);

  return result.rows[0];
};

export const getTrashedContent = async (userId, db = getPool()) => {
  const fileQuery = `
    SELECT file_id, original_name AS file_name, folder_id AS files_parent,
           size_bytes AS storage_used, trashed_at
    FROM Files
    WHERE owner_id = $1 AND trashed_at IS NOT NULL;
  `;

  const folderQuery = `
    SELECT folder_id, folder_name, parent_folder_id, trashed_at
    FROM Folders
    WHERE owner_id = $1 AND trashed_at IS NOT NULL;
  `;

  const [folders, files] = await Promise.all([
    db.query(folderQuery, [userId]),
    db.query(fileQuery, [userId]),
  ]);

  return { folders: folders.rows, files: files.rows };
};

export const restoreFile = async (fileId, userId, db = getPool()) => {
  const query = `
    UPDATE Files
    SET trashed_at = NULL
    WHERE file_id = $1 AND owner_id = $2 AND trashed_at IS NOT NULL
    RETURNING file_id, trashed_at;
  `;

  const result = await db.query(query, [fileId, userId]);

  return result.rows[0];
};

export const restoreFolder = async (folderId, userId, db = getPool()) => {
  const query = `
    UPDATE Folders
    SET trashed_at = NULL
    WHERE folder_id = $1 AND owner_id = $2 AND trashed_at IS NOT NULL
    RETURNING folder_id, trashed_at;
  `;

  const result = await db.query(query, [folderId, userId]);

  return result.rows[0];
};

// This function restores everything inside a folder, including what was trashed on its own
export const restoreFolderContents = async (folderId, userId, db = getPool()) => {
  const insideQuery = `
    WITH RECURSIVE inside AS (
    SELECT folder_id
    FROM Folders
    WHERE folder_id = $1 AND owner_id = $2

    UNION ALL

    SELECT child.folder_id
    FROM Folders AS child
    JOIN inside ON child.parent_folder_id = inside.folder_id
    )
    SELECT folder_id
    FROM inside;
  `;

  const inside = await db.query(insideQuery, [folderId, userId]);
  const folderIds = inside.rows.map((folder) => folder.folder_id);

  await db.query("UPDATE Folders SET trashed_at = NULL WHERE folder_id = ANY($1)", [folderIds]);
  await db.query("UPDATE Files SET trashed_at = NULL WHERE folder_id = ANY($1)", [folderIds]);
};

// This function checks whether an ancestor of a trashed file is also trashed
export const hasTrashedAncestor = async (fileId, userId, db = getPool()) => {
  const query = `
    WITH RECURSIVE chain AS (
    SELECT Folders.folder_id, Folders.folder_name,
           Folders.parent_folder_id, Folders.trashed_at
    FROM Folders
    JOIN Files AS f ON f.folder_id = Folders.folder_id
    WHERE f.file_id = $1 AND f.owner_id = $2

    UNION ALL

    SELECT parent.folder_id, parent.folder_name,
           parent.parent_folder_id, parent.trashed_at
    FROM Folders AS parent
    JOIN chain ON parent.folder_id = chain.parent_folder_id
    )
    SELECT folder_id, folder_name
    FROM chain
    WHERE trashed_at IS NOT NULL;
  `;

  const result = await db.query(query, [fileId, userId]);

  return result.rows.length > 0;
};

// This function checks whether a folder, or any folder above it, is trashed
export const isInTrashedFolder = async (folderId, userId, db = getPool()) => {
  const query = `
    WITH RECURSIVE chain AS (
    SELECT folder_id, parent_folder_id, trashed_at
    FROM Folders
    WHERE folder_id = $1 AND owner_id = $2

    UNION ALL

    SELECT parent.folder_id, parent.parent_folder_id, parent.trashed_at
    FROM Folders AS parent
    JOIN chain ON parent.folder_id = chain.parent_folder_id
    )
    SELECT folder_id
    FROM chain
    WHERE trashed_at IS NOT NULL;
  `;

  const result = await db.query(query, [folderId, userId]);

  return result.rows.length > 0;
};
