import { useLocation, useNavigate } from "react-router";
import { useUserData } from "../context/UserDataContext.jsx";
import { filePath, filesPath } from "../utils/route.js";

// Reads the open folder and the search from the address, and moves between them.
export function useFileNavigation() {
  const { pathname, search: queryText } = useLocation();
  const navigate = useNavigate();
  const { sharedItems } = useUserData();
  const query = new URLSearchParams(queryText);
  const filesPage = pathname === "/" || pathname === "/shared";
  const folderId = filesPage ? query.get("folder") : null;

  function changeLocation({ folder, search }, replace = false) {
    let page = filesPage ? pathname : "/";
    if (folder) page = sharedItems.some((item) => item.id === folder) ? "/shared" : "/";
    navigate(filesPath(page, { folder, search }), { replace });
  }
  return {
    filesPage,
    folderId,
    search: filesPage ? (query.get("q") ?? "") : "",
    changeLocation,
    typeSearch: (value) => changeLocation({ folder: folderId, search: value }, filesPage),
    // `from` is the page to keep behind the file, and `order` is what the arrow keys follow.
    openFile: (id, order) =>
      navigate(filePath(id), { state: { from: pathname + queryText, order } }),
  };
}
