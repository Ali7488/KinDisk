import { getUserFiles, getUserFolders } from "../model/get_content.model.js";

// This retrieves the users file-system in hierarchical order
export const getUserContent = async (userId) => {
  const [folders, files] = await Promise.all([getUserFolders(userId), getUserFiles(userId)]);
  return createHierarchy(folders, files);
};

export const createHierarchy = (folders, files, parentId = null) => {
  const foldersByParent = new Map();
  const filesByParent = new Map();

  for (const folder of folders) {
    const parent = folder.parent_folder_id;

    if (!foldersByParent.has(parent)) {
      foldersByParent.set(parent, []);
    }

    foldersByParent.get(parent).push(folder);
  }

  for (const file of files) {
    const parent = file.files_parent;

    if (!filesByParent.has(parent)) {
      filesByParent.set(parent, []);
    }

    filesByParent.get(parent).push(file);
  }

  const buildHierarchy = (parent) => {
    const childFolders = foldersByParent.get(parent) ?? [];
    const childFiles = filesByParent.get(parent) ?? [];

    return {
      folders: childFolders.map((folder) => ({
        ...folder,
        ...buildHierarchy(folder.folder_id),
      })),
      files: childFiles,
    };
  };
  return buildHierarchy(parentId);
};
