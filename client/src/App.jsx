import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import FileBrowser from "./FileBrowser.jsx";
import LoginPage from "./LoginPage.jsx";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";
import SettingsPage from "./SettingsPage.jsx";
import NotFound from "./NotFound.jsx";
import TrashPage from "./TrashPage.jsx";
import { storageCategory } from "./lib/files.js";
import { resolveTrash, sizeOf, withDescendants } from "./lib/trash.js";
import { PreferencesProvider } from "./Preferences.jsx";
import AccountPanel from "./components/AccountPanel.jsx";
import AccountMenu from "./components/AccountMenu.jsx";
import StorageMeter from "./components/StorageMeter.jsx";
import Spinner from "./components/Spinner.jsx";
import TransferPanel from "./components/TransferPanel.jsx";
const EMPTY = [];
// Every page that shows a user needs a signed-in one; this stands in until authentication exists.
const DEMO_USER = { username: "demo", role: "Administrator" };
const ADMIN_ROLES = ["admin", "administrator", "owner"];
const pages = [
  ["/", "My files", "drive"],
  ["/shared", "Shared", "shared"],
  ["/settings", "Settings", "settings"],
  ["/admin-settings", "Admin Settings", "admin"],
];
// Trash is a page of its own but sits apart from the main navigation, above Account.
const allPages = [...pages, ["/trash", "Trash", "trash"]];
const NO_CHANGES = { marks: new Map(), purged: new Set(), moved: new Set() };
// Moves the session's deletions out of their file type and into a Trash group.
function withTrash(storage, supplied, resolved) {
  if (!storage) return storage;
  const ids = (list) => new Set(list.map((item) => item.id));
  const live = ids(resolved.live);
  const breakdown = storage.breakdown?.map(({ type, bytes }) => {
    const ofType = (list) => sizeOf(list.filter((item) => storageCategory(item) === type));
    const left = ofType(supplied.items.filter((item) => !live.has(item.id)));
    const back = ofType(supplied.trash.filter((item) => live.has(item.id)));
    return { type, bytes: bytes - left + back };
  });
  return {
    used: storage.used - sizeOf(resolved.gone),
    total: storage.total,
    breakdown: breakdown && [...breakdown, { type: "Trash", bytes: sizeOf(resolved.inTrash) }],
  };
}
function readLocation() {
  return window.location.pathname + window.location.search;
}
function RedirectToLogin({ navigate }) {
  useEffect(() => navigate("/login", { replace: true }), [navigate]);
  return null;
}
function Application({
  items: suppliedItems = EMPTY,
  trash: suppliedTrash = EMPTY,
  sharedItems = EMPTY,
  storage,
  transfers = EMPTY,
  loading = false,
  error = "",
  authState = "pending",
  account = DEMO_USER,
}) {
  const [location, setLocation] = useState(readLocation);
  const [localItems, setLocalItems] = useState([]);
  const [changes, setChanges] = useState(NO_CHANGES);
  const [openedAt] = useState(Date.now);
  const all = [...suppliedItems, ...localItems, ...suppliedTrash];
  // Items deleted during this visit are dated after it began, so none can expire early.
  const resolved = resolveTrash(all, changes, openedAt);
  const items = resolved.live;
  const shownStorage = withTrash(storage, { items: suppliedItems, trash: suppliedTrash }, resolved);
  const [collapsed, setCollapsed] = useState(false);
  const searchInput = useRef(null);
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
    document.title = `${allPages.find((page) => page[0] === path)?.[1] ?? (path === "/login" ? "Sign in" : "Page not found")} · KinDisk`;
    // Typing in the top bar can change the page, and the typing must carry on.
    if (navigated.current && document.activeElement !== searchInput.current)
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
  const filesPage = path === "/" || path === "/shared";
  const search = filesPage ? (query.get("q") ?? "") : "";
  const searchPool = [
    ...items.map((item) => ({ ...item, root: "My files" })),
    ...sharedItems.map((item) => ({ ...item, root: "Shared" })),
  ];
  function changeFileLocation({ folder, search }, replace = false) {
    const params = new URLSearchParams();
    if (folder) params.set("folder", folder);
    if (search) params.set("q", search);
    // A result can live in the other tree, so a folder decides which page opens it.
    let page = filesPage ? path : "/";
    if (folder) page = sharedItems.some((item) => item.id === folder) ? "/shared" : "/";
    navigate(`${page}${params.size ? `?${params}` : ""}`, { replace });
  }
  function typeSearch(value) {
    const folder = filesPage ? query.get("folder") : null;
    changeFileLocation({ folder, search: value }, filesPage);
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
  function moveToTrash(ids) {
    const now = new Date().toISOString();
    setChanges((current) => ({
      ...current,
      marks: new Map([...current.marks, ...ids.map((id) => [id, now])]),
    }));
  }
  function restore(id) {
    const entry = resolved.entries.find((item) => item.id === id);
    // If its folder is still in Trash or gone, it comes back to the top of My files.
    const homeless = entry.parent && !items.some((item) => item.id === entry.parent);
    setChanges((current) => ({
      ...current,
      marks: new Map([...current.marks, [id, null]]),
      moved: homeless ? new Set([...current.moved, id]) : current.moved,
    }));
  }
  function purge(id) {
    const ids = withDescendants(resolved.inTrash, [id], resolved.own);
    setChanges((current) => ({ ...current, purged: new Set([...current.purged, ...ids]) }));
  }
  const knownPage = allPages.some((page) => page[0] === path);
  const isAdmin = ADMIN_ROLES.includes(account.role?.toLowerCase());
  const userActions = [
    { id: "switch", label: "Switch user", run: () => navigate("/login") },
    { id: "settings", label: "Settings", run: () => navigate("/settings") },
    ...(isAdmin
      ? [{ id: "admin", label: "Admin Settings", run: () => navigate("/admin-settings") }]
      : []),
    { id: "sign-out", label: "Sign out", danger: true, run: () => navigate("/") },
  ];
  if (path === "/login") return <LoginPage onBrowseFiles={(event) => link(event, "/")} />;
  // Every app page needs a signed-in user. Unknown paths are left to NotFound.
  if (knownPage && authState === "signed-out") return <RedirectToLogin navigate={navigate} />;
  if (knownPage && authState !== "signed-in")
    return (
      <main id="page-content" className="auth-pending" tabIndex={-1}>
        <Spinner loading />
      </main>
    );
  return (
    <div
      className={`workspace ${collapsed ? "is-collapsed" : ""} ${transfers.length ? "has-transfers" : ""}`}
    >
      <a className="skip-link" href="#page-content">
        Skip to content
      </a>
      <aside className="rail" aria-label="Workspace">
        <div className="rail-head">
          <Brand compact={collapsed} />
          <button
            type="button"
            className="rail-toggle"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((value) => !value)}
          >
            <Icon name="chevron" />
          </button>
        </div>
        <div className="rail-scroll">
          <nav aria-label="Main navigation">
            {pages.map(([href, label, icon]) => (
              <a
                key={href}
                href={href}
                className="nav-item"
                aria-label={label}
                title={collapsed ? label : undefined}
                aria-current={path === href ? "page" : undefined}
                onClick={(event) => link(event, href)}
              >
                <Icon name={icon} />
                <span className="nav-label">{label}</span>
              </a>
            ))}
          </nav>
          <div className="rail-foot">
            <a
              href="/trash"
              className="nav-item trash-link"
              aria-label="Trash"
              title={collapsed ? "Trash" : undefined}
              aria-current={path === "/trash" ? "page" : undefined}
              onClick={(event) => link(event, "/trash")}
            >
              <Icon name="trash" />
              <span className="nav-label">Trash</span>
            </a>
            <AccountMenu
              actions={[
                { id: "switch", label: "Switch account", run: () => navigate("/login") },
                { id: "sign-out", label: "Sign out", run: () => navigate("/") },
              ]}
            >
              <Icon name="user" />
              <span className="nav-label">Account</span>
            </AccountMenu>
          </div>
          <StorageMeter
            used={shownStorage?.used ?? null}
            total={shownStorage?.total ?? null}
            breakdown={shownStorage?.breakdown}
            trash={sizeOf(resolved.inTrash)}
          />
        </div>
      </aside>
      <div className="workspace-body">
        <header className="topbar">
          <label className="search-field">
            <Icon name="search" />
            <span className="sr-only">Search all files</span>
            <input
              ref={searchInput}
              type="search"
              placeholder="Search all files"
              value={search}
              onChange={(event) => typeSearch(event.target.value)}
            />
          </label>
          {search && (
            <button
              type="button"
              className="icon-button"
              aria-label="Clear search"
              onClick={() => {
                typeSearch("");
                searchInput.current?.focus();
              }}
            >
              <Icon name="close" />
            </button>
          )}
          <AccountMenu label="User menu" className="avatar-button" actions={userActions} below>
            {account.username.slice(0, 2).toUpperCase()}
          </AccountMenu>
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
              search={search}
              searchPool={searchPool}
              onLocationChange={changeFileLocation}
              onCreateItem={path === "/" ? createItem : undefined}
              onTrash={path === "/" ? moveToTrash : undefined}
              loading={path === "/" && loading}
              unavailable={path === "/" && Boolean(error)}
            />
          ) : path === "/settings" ? (
            <SettingsPage
              profile={
                <AccountPanel
                  account={account}
                  items={items}
                  storage={shownStorage}
                  onSwitchAccount={() => navigate("/login")}
                  onSignOut={() => navigate("/")}
                />
              }
            />
          ) : path === "/trash" ? (
            <TrashPage entries={resolved.entries} items={all} onRestore={restore} onPurge={purge} />
          ) : path === "/admin-settings" ? (
            <>
              <h1 className="page-heading">Admin Settings</h1>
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
