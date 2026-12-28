import { useEffect } from "react";
import FileBrowser from "../../components/files/FileBrowser.jsx";
import { useUserData } from "../../context/UserDataContext.jsx";
import { searchableItems } from "../../utils/files.js";
import styles from "./MyFilesPage.module.css";

export default function MyFilesPage(browser) {
  const {
    contents,
    sharedItems,
    loadContents,
    createFolder,
    createFile,
    rename,
    moveFile,
    moveToTrash,
  } = useUserData();
  const { items, loading, error } = contents;
  useEffect(() => {
    void loadContents();
  }, [loadContents]);
  return (
    <>
      {error && (
        <p className={`field-error ${styles.loadError}`} role="alert">
          Could not load your files: {error}
        </p>
      )}
      <FileBrowser
        {...browser}
        items={items}
        searchPool={searchableItems(items, sharedItems)}
        title="My Files"
        loading={loading}
        unavailable={Boolean(error)}
        onCreateFolder={createFolder}
        onCreateFile={createFile}
        onRename={rename}
        onMoveFile={moveFile}
        onTrash={moveToTrash}
      />
    </>
  );
}
