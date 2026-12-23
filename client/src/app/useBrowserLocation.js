import { useCallback, useEffect, useRef, useState } from "react";
import { allPages } from "./pages.js";

function readLocation() {
  return window.location.pathname + window.location.search;
}

// URL and history handling: the current path, navigation, titles, focus and scroll position.
export function useBrowserLocation(searchInput) {
  const [location, setLocation] = useState(readLocation);
  const navigated = useRef(false);
  const [path, queryText] = location.split("?");
  const navigate = useCallback((target, { replace = false } = {}) => {
    if (!replace)
      window.history.replaceState({ ...window.history.state, scrollY: window.scrollY }, "");
    window.history[replace ? "replaceState" : "pushState"]({ scrollY: 0 }, "", target);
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
    document.title = `${allPages.find((page) => page[0] === path)?.[1] ?? (path === "/login" ? "Sign in" : "Page not found")} · KinDisk`;
    // Typing in the top bar can change the page, and the typing must carry on.
    if (navigated.current && document.activeElement !== searchInput.current)
      document.getElementById(path === "/login" ? "login" : "page-content")?.focus();
  }, [path, searchInput]);
  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      window.scrollTo(0, window.history.state?.scrollY ?? 0),
    );
    return () => cancelAnimationFrame(frame);
  }, [location]);
  function link(event, target) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    navigate(target);
  }
  return { path, query: new URLSearchParams(queryText), navigate, link };
}
