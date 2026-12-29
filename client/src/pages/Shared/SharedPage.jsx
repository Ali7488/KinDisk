import { useEffect } from "react";
import { useFileNavigation } from "../../app/useFileNavigation.js";
import FileBrowser from "../../components/files/FileBrowser.jsx";
import { useUserData } from "../../context/UserDataContext.jsx";
import { searchableItems } from "../../utils/files.js";

export default function SharedPage() {
  const { folderId, search, changeLocation, openFile } = useFileNavigation();
  const { contents, sharedItems, loadContents } = useUserData();
  // Searching here covers My Files too.
  useEffect(() => {
    void loadContents();
  }, [loadContents]);
  return (
    <FileBrowser
      folderId={folderId}
      search={search}
      onLocationChange={changeLocation}
      onOpenFile={openFile}
      items={sharedItems}
      searchPool={searchableItems(contents.items, sharedItems)}
      title="Shared"
    />
  );
}
