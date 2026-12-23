import Icon from "../icons/Icon.jsx";
import AccountMenu from "../menus/AccountMenu.jsx";
import Avatar from "../avatar/Avatar.jsx";
import styles from "./TopBar.module.css";

const ADMIN_ROLES = ["admin", "administrator", "owner"];

export default function TopBar({
  searchInput,
  search,
  onSearch,
  account,
  navigate,
  onSwitchUser,
  onSignOut,
}) {
  const isAdmin = ADMIN_ROLES.includes(account.role?.toLowerCase());
  const userActions = [
    { id: "switch", label: "Switch user", run: onSwitchUser },
    { id: "settings", label: "Settings", run: () => navigate("/settings") },
    ...(isAdmin
      ? [{ id: "admin", label: "Group Settings", run: () => navigate("/group-settings") }]
      : []),
    { id: "sign-out", label: "Sign out", danger: true, run: onSignOut },
  ];
  return (
    <header className={styles.topbar}>
      <label className={styles.search}>
        <Icon name="search" />
        <span className="sr-only">Search all files</span>
        <input
          ref={searchInput}
          type="search"
          placeholder="Search all files"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </label>
      {search && (
        <button
          type="button"
          className="icon-button"
          aria-label="Clear search"
          onClick={() => {
            onSearch("");
            searchInput.current?.focus();
          }}
        >
          <Icon name="close" />
        </button>
      )}
      <AccountMenu label="User menu" className={styles.avatarButton} actions={userActions}>
        <Avatar account={account} />
      </AccountMenu>
    </header>
  );
}
