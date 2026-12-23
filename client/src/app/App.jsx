import { useEffect, useRef, useState } from "react";
import "./App.css";
import { PreferencesProvider } from "../context/Preferences.jsx";
import Sidebar from "../components/layout/Sidebar.jsx";
import TopBar from "../components/layout/TopBar.jsx";
import Spinner from "../components/feedback/Spinner.jsx";
import TransferPanel from "../components/transfers/TransferPanel.jsx";
import AdminSettingsPage from "../pages/AdminSettings/AdminSettingsPage.jsx";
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

const EMPTY = [];
// Every page that shows a user needs a signed-in one; this stands in until authentication exists.
const DEMO_USER = { username: "demo", role: "Administrator" };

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
  authState = "pending",
  account = DEMO_USER,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const searchInput = useRef(null);
  const { path, query, navigate, link } = useBrowserLocation(searchInput);
  const [localItems, createItem] = useLocalItems();
  const trash = useTrash({
    supplied: suppliedItems,
    local: localItems,
    suppliedTrash,
    storage: suppliedStorage,
  });
  const { items, storage } = trash;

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
  // Navigation only: no session is started or ended until authentication exists.
  const switchAccount = () => navigate("/login");
  const signOut = () => navigate("/");
  const browserProps = {
    folderId: query.get("folder"),
    search,
    searchPool,
    onLocationChange: changeFileLocation,
  };

  if (path === "/login") return <LoginPage onBrowseFiles={(event) => link(event, "/")} />;
  const knownPage = allPages.some((page) => page[0] === path);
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
      <Sidebar
        path={path}
        link={link}
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        storage={storage}
        trashBytes={trash.trashBytes}
        onSwitchAccount={switchAccount}
        onSignOut={signOut}
      />
      <div className="workspace-body">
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
          className={`file-area ${filesPage ? "file-content" : "page-content"}`}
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
          ) : path === "/admin-settings" ? (
            <AdminSettingsPage />
          ) : (
            <NotFound authState={authState} navigate={navigate} link={link} />
          )}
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
