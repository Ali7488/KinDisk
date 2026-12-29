import { useEffect, useRef } from "react";
import { matchPath, useLocation, useNavigationType } from "react-router";
import { allPages } from "./pages.js";

// What a browser does by itself when it loads a new page: the tab title, the focus and the scroll.
// While a file is open, `path` is the page behind it.
export function usePageChange(path, fileOpen) {
  const location = useLocation();
  const type = useNavigationType();
  const lastPath = useRef(path);

  useEffect(() => {
    if (fileOpen) return;
    const page = allPages.find(([href]) => matchPath(href, path));
    const title = page?.[3] ?? page?.[1] ?? (path === "/login" ? "Sign in" : "Page not found");
    document.title = `${title} · KinDisk`;
  }, [path, fileOpen]);

  useEffect(() => {
    const changed = lastPath.current !== path;
    lastPath.current = path;
    // Typing in the search box can also change the page, and must not lose the focus.
    if (!changed || document.activeElement?.type === "search") return;
    document.getElementById(path === "/login" ? "login" : "page-content")?.focus();
  }, [path]);

  // Back and forward are "POP". The browser returns to the old scroll position there.
  useEffect(() => {
    if (!fileOpen && type !== "POP") window.scrollTo(0, 0);
  }, [location, fileOpen, type]);
}
