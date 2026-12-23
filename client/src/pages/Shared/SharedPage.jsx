import FileBrowser from "../../components/files/FileBrowser.jsx";

// Read-only: nothing can be created in or deleted from what others share.
export default function SharedPage(browser) {
  return <FileBrowser {...browser} title="Shared" />;
}
