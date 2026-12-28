import { useCallback } from "react";
import { findFile } from "../utils/files.js";
import { filePath, filesPath, viewedFileId } from "../utils/route.js";

// Works out which page, folder and search the address shows, and moves between them. While a file
// is open, `path` is the page behind the viewer.
export function useFileNavigation({ location, navigate, items, sharedItems }) {
  const fileId = viewedFileId(location.split("?")[0]);

  function behindViewer() {
    const file = findFile([...items, ...sharedItems], fileId);
    return filesPath(sharedItems.includes(file) ? "/shared" : "/", { folder: file?.parent });
  }
  const shown = fileId === null ? location : (window.history.state?.from ?? behindViewer());
  const [path, queryText] = shown.split("?");
  const query = new URLSearchParams(queryText);
  const filesPage = path === "/" || path === "/shared";
  const folderId = filesPage ? query.get("folder") : null;

  function changeLocation({ folder, search }, replace = false) {
    let page = filesPage ? path : "/";
    if (folder) page = sharedItems.some((item) => item.id === folder) ? "/shared" : "/";
    navigate(filesPath(page, { folder, search }), { replace });
  }
  const showFile = useCallback(
    (id) => navigate(filePath(id), { replace: true, state: window.history.state }),
    [navigate],
  );
  const closeFile = useCallback(() => {
    if (window.history.state?.from) window.history.back();
    else navigate(shown, { replace: true });
  }, [navigate, shown]);

  return {
    path,
    filesPage,
    fileId,
    folderId,
    search: filesPage ? (query.get("q") ?? "") : "",
    changeLocation,
    typeSearch: (value) => changeLocation({ folder: folderId, search: value }, filesPage),
    openFile: (id, order) => navigate(filePath(id), { state: { from: location, order } }),
    showFile,
    closeFile,
  };
}
