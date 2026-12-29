import { useEffect } from "react";
import { useFileNavigation } from "../../app/useFileNavigation.js";
import FileBrowser from "../../components/files/FileBrowser.jsx";
import { useUserData } from "../../context/UserDataContext.jsx";
import { searchableItems } from "../../utils/files.js";
import styles from "./MyFilesPage.module.css";

export default function MyFilesPage() {
  const { folderId, search, changeLocation, openFile } = useFileNavigation();
  const {
    contents,
    sharedItems,
    loadContents,
    createFolder,
    createFile,
    rename,
    move,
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
        folderId={folderId}
        search={search}
        onLocationChange={changeLocation}
        onOpenFile={openFile}
        items={items}
        searchPool={searchableItems(items, sharedItems)}
        title="My Files"
        loading={loading}
        unavailable={Boolean(error)}
        onCreateFolder={createFolder}
        onCreateFile={createFile}
        onRename={rename}
        onMove={move}
        onTrash={moveToTrash}
      />
    </>
  );
}
