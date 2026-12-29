import { useEffect, useRef, useState } from "react";
import { AuthProvider, useAuth } from "../context/AuthContext.jsx";
import { UserDataProvider, useUserData } from "../context/UserDataContext.jsx";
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
import { useFileNavigation } from "./useFileNavigation.js";
import styles from "./App.module.css";

function RedirectToLogin({ navigate }) {
  useEffect(() => navigate("/login", { replace: true }), [navigate]);
  return null;
}

function Application() {
  const auth = useAuth();
  const signedInUser = useUser();
  const data = useUserData();
  const { contents, sharedItems, storage, trash, transfers, loadStorage, loadUser } = data;
  // Until sign-in exists, the name comes from the API. After that, the session already has it.
  const account = (auth.user ? null : data.user) ?? signedInUser;
  const [collapsed, setCollapsed] = useState(false);
  const searchInput = useRef(null);
  const { location, navigate, link } = useBrowserLocation(searchInput);
  const files = useFileNavigation({ location, navigate, items: contents.items, sharedItems });
  const { path } = files;
  const signedIn = auth.status === "signed-in";
  const needsUser = signedIn && !auth.user;
  useEffect(() => {
    if (signedIn) void loadStorage();
  }, [signedIn, loadStorage]);
  useEffect(() => {
    if (needsUser) void loadUser();
  }, [needsUser, loadUser]);
  const switchAccount = () => navigate("/login");
  const signOut = auth.signOut ?? (() => navigate("/"));

  if (path === "/login")
    return (
      <LoginPage
        onSignedIn={() => navigate("/", { replace: true })}
        onBrowseFiles={(event) => link(event, "/")}
      />
    );
  const knownPage = allPages.some((page) => page[0] === path);
  if (knownPage && auth.status === "signed-out") return <RedirectToLogin navigate={navigate} />;
  if (knownPage && auth.status !== "signed-in")
    return (
      <main id="page-content" className={styles.authPending} tabIndex={-1}>
        <Spinner loading />
      </main>
    );

  const browser = {
    folderId: files.folderId,
    search: files.search,
    onLocationChange: files.changeLocation,
    onOpenFile: files.openFile,
  };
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
        trashBytes={trash.bytes}
      />
      <div className={styles.body}>
        <TopBar
          searchInput={searchInput}
          search={files.search}
          onSearch={files.typeSearch}
          account={account}
          navigate={navigate}
          onSwitchUser={switchAccount}
          onSignOut={signOut}
        />
        {auth.error && (
          <p className={`field-error ${styles.authError}`} role="alert">
            {auth.error}
          </p>
        )}
        <main
          id="page-content"
          className={`${styles.fileArea} ${files.filesPage ? "file-content" : styles.pageContent}`}
          tabIndex={-1}
        >
          {path === "/" ? (
            <MyFilesPage {...browser} />
          ) : path === "/home" ? (
            <HomePage
              onOpenFile={files.openFile}
              onOpenFolder={(folder) => files.changeLocation({ folder })}
              onAddFiles={() => navigate("/")}
            />
          ) : path === "/shared" ? (
            <SharedPage {...browser} />
          ) : path === "/settings" ? (
            <SettingsPage account={account} onSwitchAccount={switchAccount} onSignOut={signOut} />
          ) : path === "/trash" ? (
            <TrashPage />
          ) : path === "/group-settings" ? (
            <GroupSettingsPage />
          ) : (
            <NotFound authState={auth.status} navigate={navigate} link={link} />
          )}
        </main>
      </div>
      <TransferPanel jobs={transfers} />
      {files.fileId !== null && (
        <FileViewer fileId={files.fileId} onShow={files.showFile} onClose={files.closeFile} />
      )}
    </div>
  );
}

export default function App({
  authState,
  authRoutes,
  account,
  DataProvider = UserDataProvider,
  data,
}) {
  return (
    <AuthProvider state={authState} routes={authRoutes}>
      <UserProvider user={account}>
        <UserPreferencesProvider>
          <DataProvider {...data}>
            <Application />
          </DataProvider>
        </UserPreferencesProvider>
      </UserProvider>
    </AuthProvider>
  );
}
