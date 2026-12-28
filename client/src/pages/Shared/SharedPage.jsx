import { useEffect } from "react";
import FileBrowser from "../../components/files/FileBrowser.jsx";
import { useUserData } from "../../context/UserDataContext.jsx";
import { searchableItems } from "../../utils/files.js";

export default function SharedPage(browser) {
  const { contents, sharedItems, loadContents } = useUserData();
  // Searching here covers My Files too.
  useEffect(() => {
    void loadContents();
  }, [loadContents]);
  return (
    <FileBrowser
      {...browser}
      items={sharedItems}
      searchPool={searchableItems(contents.items, sharedItems)}
      title="Shared"
    />
  );
}
