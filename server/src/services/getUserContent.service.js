import { getUserFiles, getUserFolders } from "../model/get_content.model.js";
import { logger } from "../utils/logger.js";

export const getUserContent = async (id) => {
  const folders = await getUserFolders(id);
  const files = await getUserFiles(id);
  logger.info("[User Content]", [folders.length, files.length]);
  return { folders, files };
  // const rootContent = createHeirarchy(folders, files);
  // return rootContent;
};

export const createHeirarchy = (folders, files, parentId = null) => {
  const directoryRootFolders = folders.filter((folder) => folder.parent_folder_id === parentId);

  const directoryRootFiles = files.filter((file) => file.files_parent === parentId);

  return { directoryRootFolders, directoryRootFiles };
};
