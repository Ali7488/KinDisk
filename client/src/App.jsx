import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import FileBrowser from "./FileBrowser.jsx";
import LoginPage from "./LoginPage.jsx";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";
import SettingsPage from "./SettingsPage.jsx";
import NotFound from "./NotFound.jsx";
import { PreferencesProvider } from "./Preferences.jsx";
import StorageMeter from "./components/StorageMeter.jsx";
import TransferPanel from "./components/TransferPanel.jsx";
const EMPTY = [];
const pages = [
  ["/", "My files", "drive"],
  ["/shared", "Shared", "shared"],
  ["/settings", "Settings", "settings"],
  ["/admin-settings", "Admin Settings", "admin"],
];
function readLocation() {
  return window.location.pathname + window.location.search;
}
function Application({
  items: suppliedItems = EMPTY,
  sharedItems = EMPTY,
  storage,
  transfers = EMPTY,
  loading = false,
  error = "",
  onRefresh,
  authState = "pending",
}) {
  const [location, setLocation] = useState(readLocation);
  const [localItems, setLocalItems] = useState([]);
  const items = [...suppliedItems, ...localItems];
  const [collapsed, setCollapsed] = useState(false);
  const navigated = useRef(false);
  const path = location.split("?")[0];
  const query = new URLSearchParams(location.split("?")[1]);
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
    document.title = `${pages.find((page) => page[0] === path)?.[1] ?? (path === "/login" ? "Sign in" : "Page not found")} · KinDisk`;
    if (navigated.current)
      document.getElementById(path === "/login" ? "login" : "page-content")?.focus();
  }, [path]);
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
  function changeFileLocation({ folder, search }, replace = false) {
    const params = new URLSearchParams();
    if (folder) params.set("folder", folder);
    if (search) params.set("q", search);
    navigate(`${path}${params.size ? `?${params}` : ""}`, { replace });
  }
  async function createItem({ name, parentId, kind }) {
    setLocalItems((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        name,
        parent: parentId,
        kind,
        createdAt: new Date().toISOString(),
        sizeBytes: null,
        local: true,
      },
    ]);
  }
  if (path === "/login") return <LoginPage onBrowseFiles={(event) => link(event, "/")} />;
  const knownPage = pages.some((page) => page[0] === path);
  return (
    <div
      className={`workspace ${collapsed ? "is-collapsed" : ""} ${transfers.length ? "has-transfers" : ""}`}
    >
      <a className="skip-link" href="#page-content">
        Skip to content
      </a>
      <aside className="rail" aria-label="Workspace">
        <Brand compact={collapsed} />
        <button
          className="plain-button rail-toggle"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? "»" : "«"}
        </button>
        <nav aria-label="Main navigation">
          {pages.map(([href, label, icon]) => (
            <a
              key={href}
              href={href}
              className="nav-item"
              aria-label={label}
              aria-current={path === href ? "page" : undefined}
              onClick={(event) => link(event, href)}
            >
              <Icon name={icon} />
              <span className="nav-label">{label}</span>
            </a>
          ))}
        </nav>
        <StorageMeter used={storage?.used ?? null} total={storage?.total ?? null} />
      </aside>
      <div className="workspace-body">
        <header className="topbar">
          <span>{pages.find((page) => page[0] === path)?.[1] ?? "KinDisk"}</span>
          <div className="topbar-actions">
            {onRefresh && path === "/" && (
              <button type="button" className="plain-button" onClick={onRefresh} disabled={loading}>
                Refresh
              </button>
            )}
            <a href="/login" onClick={(event) => link(event, "/login")}>
              Sign in
            </a>
          </div>
        </header>
        <main
          id="page-content"
          className={`file-area ${["/", "/shared"].includes(path) ? "file-content" : "page-content"}`}
          tabIndex={-1}
        >
          {path === "/" && error && (
            <p className="field-error" role="alert">
              Could not load your files: {error}
            </p>
          )}
          {path === "/" || path === "/shared" ? (
            <FileBrowser
              key={path}
              items={path === "/" ? items : sharedItems}
              title={path === "/shared" ? "Shared" : "My files"}
              folderId={query.get("folder")}
              search={query.get("q") ?? ""}
              onLocationChange={changeFileLocation}
              onCreateItem={path === "/" ? createItem : undefined}
              loading={path === "/" && loading}
              unavailable={path === "/" && Boolean(error)}
            />
          ) : path === "/settings" ? (
            <SettingsPage />
          ) : path === "/admin-settings" ? (
            <>
              <h1>Admin Settings</h1>
              <p className="page-description">Administrative settings are unavailable.</p>
            </>
          ) : !knownPage ? (
            <NotFound authState={authState} navigate={navigate} link={link} />
          ) : null}
        </main>
      </div>
      <TransferPanel jobs={transfers} />
    </div>
  );
}
export default function App(props) {
  return (
    <PreferencesProvider>
      <Application {...props} />
    </PreferencesProvider>
  );
}
