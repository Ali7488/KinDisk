import { useEffect, useRef, useState } from "react";
import { Outlet } from "react-router";
import Sidebar from "../components/layout/Sidebar.jsx";
import TopBar from "../components/layout/TopBar.jsx";
import TransferPanel from "../components/transfers/TransferPanel.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useUserData } from "../context/UserDataContext.jsx";
import { useAccount } from "./useAccount.js";
import { useFileNavigation } from "./useFileNavigation.js";
import styles from "./App.module.css";

// The sidebar and top bar. <Outlet /> is where the current page goes.
export default function Workspace() {
  const auth = useAuth();
  const { account, switchAccount, signOut } = useAccount();
  const { storage, trash, transfers, loadStorage, loadUser } = useUserData();
  const { filesPage, search, typeSearch } = useFileNavigation();
  const [collapsed, setCollapsed] = useState(false);
  const searchInput = useRef(null);
  const signedIn = auth.status === "signed-in";
  const needsUser = signedIn && !auth.user;
  useEffect(() => {
    if (signedIn) void loadStorage();
  }, [signedIn, loadStorage]);
  useEffect(() => {
    if (needsUser) void loadUser();
  }, [needsUser, loadUser]);
  return (
    <div
      className={`workspace ${collapsed ? "is-collapsed" : ""} ${transfers.length ? "has-transfers" : ""}`}
    >
      <a className={styles.skipLink} href="#page-content">
        Skip to content
      </a>
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        storage={storage}
        trashBytes={trash.bytes}
      />
      <div className={styles.body}>
        <TopBar
          searchInput={searchInput}
          search={search}
          onSearch={typeSearch}
          account={account}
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
          className={`${styles.fileArea} ${filesPage ? "file-content" : styles.pageContent}`}
          tabIndex={-1}
        >
          <Outlet />
        </main>
      </div>
      <TransferPanel jobs={transfers} />
    </div>
  );
}
