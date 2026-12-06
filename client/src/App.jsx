import { useEffect, useRef, useState } from "react";
import "./App.css";
import FileBrowser from "./FileBrowser.jsx";
import LoginPage from "./LoginPage.jsx";

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const hasNavigated = useRef(false);

  useEffect(() => {
    function onPopState() {
      hasNavigated.current = true;
      setPathname(window.location.pathname);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title = pathname === "/login" ? "Sign in · KinDisk" : "KinDisk";
    if (hasNavigated.current) {
      document.getElementById(pathname === "/login" ? "login" : "files")?.focus();
    }
  }, [pathname]);

  function goTo(path) {
    hasNavigated.current = true;
    window.history.pushState(null, "", path);
    setPathname(path);
  }

  function followLink(event, path) {
    // Preserve ordinary link behavior for opening a separate tab or window.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    goTo(path);
  }

  if (pathname === "/login") {
    return <LoginPage onBrowseFiles={(event) => followLink(event, "/")} />;
  }

  // File data and writes are intentionally unconnected until backend integration.
  return <FileBrowser onOpenLogin={(event) => followLink(event, "/login")} />;
}
