import { useCallback, useEffect, useRef, useState } from "react";
import { AuthProvider, useAuth } from "../context/AuthProvider.jsx";
import { UserProvider, useUser } from "../context/UserContext.jsx";
import { UserPreferencesProvider } from "../context/UserPreferences.jsx";
import Sidebar from "../components/layout/Sidebar.jsx";
import TopBar from "../components/layout/TopBar.jsx";
import Spinner from "../components/feedback/Spinner.jsx";
import TransferPanel from "../components/transfers/TransferPanel.jsx";
import FileViewer from "../pages/FileViewer/FileViewer.jsx";
import GroupSettingsPage from "../pages/GroupSettings/GroupSettingsPage.jsx";
import HomePage from "../pages/Home/HomePage.jsx";
import LoginPage from "../pages/Login/LoginPage.jsx";
import MyFilesPage from "../pages/MyFiles/MyFilesPage.jsx";
import NotFound from "../pages/NotFound/NotFound.jsx";
import SettingsPage from "../pages/Settings/SettingsPage.jsx";
import SharedPage from "../pages/Shared/SharedPage.jsx";
import TrashPage from "../pages/Trash/TrashPage.jsx";
import { allPages } from "./pages.js";
import { useBrowserLocation } from "./useBrowserLocation.js";
import { useLocalItems } from "./useLocalItems.js";
import { useTrash } from "./useTrash.js";
import { filePath, viewedFileId } from "../utils/route.js";
import styles from "./App.module.css";

const EMPTY = [];

function RedirectToLogin({ navigate }) {
  useEffect(() => navigate("/login", { replace: true }), [navigate]);
  return null;
}

function Application({
  items: suppliedItems = EMPTY,
  trash: suppliedTrash = EMPTY,
  sharedItems = EMPTY,
  storage: suppliedStorage,
  transfers = EMPTY,
  loading = false,
  error = "",
}) {
  const authState = useAuth();
  const account = useUser();
  const [collapsed, setCollapsed] = useState(false);
  const searchInput = useRef(null);
  const { location, navigate, link } = useBrowserLocation(searchInput);
  const [localItems, createItem] = useLocalItems();
  const trash = useTrash({
    supplied: suppliedItems,
    local: localItems,
    suppliedTrash,
    storage: suppliedStorage,
  });
  const { items, storage } = trash;

  // A file is viewed over the page it was opened from. A direct link has its folder instead.
  const viewing = viewedFileId(location.split("?")[0]);
  const pool = [...items, ...sharedItems];
  const viewed =
    viewing === null
      ? undefined
      : pool.find((item) => item.kind !== "Folder" && String(item.id) === viewing);
  const from = viewing === null ? null : window.history.state?.from;
  const home = () => {
    const root = viewed && sharedItems.includes(viewed) ? "/shared" : "/";
    return viewed?.parent ? `${root}?folder=${encodeURIComponent(viewed.parent)}` : root;
  };
  const shown = viewing === null ? location : (from ?? home());
  const [path, queryText] = shown.split("?");
  const query = new URLSearchParams(queryText);

  const filesPage = path === "/" || path === "/shared";
  const search = filesPage ? (query.get("q") ?? "") : "";
  const searchPool = [
    ...items.map((item) => ({ ...item, root: "My Files" })),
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
  function openFile(id, order) {
    navigate(filePath(id), { state: { from: location, order } });
  }
  // The order on screen when it was opened, or else the folder as loaded.
  const order = viewed
    ? (window.history.state?.order ??
      pool.filter((i) => i.parent === viewed.parent).map((i) => i.id))
    : [];
  const siblings = order
    .map((id) => pool.find((item) => item.id === id && item.kind !== "Folder"))
    .filter(Boolean);
  const position = siblings.findIndex((item) => item.id === viewed?.id);
  // Moving between files replaces the entry, so Back still closes the viewer.
  const showFile = useCallback(
    (id) => navigate(filePath(id), { replace: true, state: window.history.state }),
    [navigate],
  );
  const closeFile = useCallback(() => {
    if (window.history.state?.from) window.history.back();
    else navigate(shown, { replace: true });
  }, [navigate, shown]);
  // Navigation only: no session is started or ended until authentication exists.
  const switchAccount = () => navigate("/login");
  const signOut = () => navigate("/");
  const browserProps = {
    folderId: query.get("folder"),
    search,
    searchPool,
    onLocationChange: changeFileLocation,
    onOpenFile: openFile,
  };

  if (path === "/login") return <LoginPage onBrowseFiles={(event) => link(event, "/")} />;
  const knownPage = allPages.some((page) => page[0] === path);
  // Every app page needs a signed-in user. Unknown paths are left to NotFound.
  if (knownPage && authState === "signed-out") return <RedirectToLogin navigate={navigate} />;
  if (knownPage && authState !== "signed-in")
    return (
      <main id="page-content" className={styles.authPending} tabIndex={-1}>
        <Spinner loading />
      </main>
    );

  return (
    <div
      className={`workspace ${collapsed ? "is-collapsed" : ""} ${transfers.length ? "has-transfers" : ""}`}
    >
      <a className={styles.skipLink} href="#page-content">
        Skip to content
      </a>
      <Sidebar
        path={path}
        link={link}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        storage={storage}
        trashBytes={trash.trashBytes}
      />
      <div className={styles.body}>
        <TopBar
          searchInput={searchInput}
          search={search}
          onSearch={typeSearch}
          account={account}
          navigate={navigate}
          onSwitchUser={switchAccount}
          onSignOut={signOut}
        />
        <main
          id="page-content"
          className={`${styles.fileArea} ${filesPage ? "file-content" : styles.pageContent}`}
          tabIndex={-1}
        >
          {path === "/" ? (
            <MyFilesPage
              {...browserProps}
              items={items}
              loading={loading}
              error={error}
              onCreateItem={createItem}
              onTrash={trash.moveToTrash}
            />
          ) : path === "/home" ? (
            <HomePage
              items={items}
              loading={loading}
              error={error}
              onOpenFile={openFile}
              onOpenFolder={(folder) => changeFileLocation({ folder })}
              onAddFiles={() => navigate("/")}
            />
          ) : path === "/shared" ? (
            <SharedPage {...browserProps} items={sharedItems} />
          ) : path === "/settings" ? (
            <SettingsPage
              account={account}
              items={items}
              storage={storage}
              onSwitchAccount={switchAccount}
              onSignOut={signOut}
            />
          ) : path === "/trash" ? (
            <TrashPage
              entries={trash.entries}
              items={trash.all}
              onRestore={trash.restore}
              onPurge={trash.purge}
            />
          ) : path === "/group-settings" ? (
            <GroupSettingsPage />
          ) : (
            <NotFound authState={authState} navigate={navigate} link={link} />
          )}
        </main>
      </div>
      <TransferPanel jobs={transfers} />
      {viewing !== null && (
        <FileViewer
          item={viewed}
          loading={loading}
          previous={siblings[position - 1]}
          next={position < 0 ? undefined : siblings[position + 1]}
          onShow={showFile}
          onClose={closeFile}
        />
      )}
    </div>
  );
}

export default function App({ authState, account, ...props }) {
  return (
    <AuthProvider state={authState}>
      <UserProvider user={account}>
        <UserPreferencesProvider>
          <Application {...props} />
        </UserPreferencesProvider>
      </UserProvider>
    </AuthProvider>
  );
}
