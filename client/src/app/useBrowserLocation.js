import { useCallback, useEffect, useRef, useState } from "react";
import { allPages } from "./pages.js";
import { viewedFileId } from "../utils/route.js";

function readLocation() {
  return window.location.pathname + window.location.search;
}

// URL and history handling: the current path, navigation, titles, focus and scroll position.
export function useBrowserLocation(searchInput) {
  const [location, setLocation] = useState(readLocation);
  const navigated = useRef(false);
  const path = location.split("?")[0];
  // The viewer sits over a page, which keeps its own focus and scroll position.
  const viewing = viewedFileId(path) !== null;
  const wasViewing = useRef(viewing);
  const navigate = useCallback((target, { replace = false, state } = {}) => {
    if (!replace)
      window.history.replaceState({ ...window.history.state, scrollY: window.scrollY }, "");
    window.history[replace ? "replaceState" : "pushState"]({ scrollY: 0, ...state }, "", target);
    navigated.current = true;
    setLocation(readLocation());
  }, []);
  useEffect(() => {
    function pop() {
      navigated.current = true;
      setLocation(readLocation());
    }
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    const closedViewer = wasViewing.current && !viewing;
    wasViewing.current = viewing;
    if (viewing) return;
    const page = allPages.find(([href]) => href === path);
    const title = page?.[3] ?? page?.[1] ?? (path === "/login" ? "Sign in" : "Page not found");
    document.title = `${title} · KinDisk`;
    // Typing in the top bar can change the page, and the typing must carry on. Closing the
    // viewer returns focus to the file it was opened from.
    if (navigated.current && !closedViewer && document.activeElement !== searchInput.current)
      document.getElementById(path === "/login" ? "login" : "page-content")?.focus();
  }, [path, viewing, searchInput]);
  useEffect(() => {
    if (viewing) return;
    const frame = requestAnimationFrame(() =>
      window.scrollTo(0, window.history.state?.scrollY ?? 0),
    );
    return () => cancelAnimationFrame(frame);
  }, [location, viewing]);
  function link(event, target) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    navigate(target);
  }
  return { location, navigate, link };
}
