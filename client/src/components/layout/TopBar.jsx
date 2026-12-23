import Icon from "../icons/Icon.jsx";
import AccountMenu from "../menus/AccountMenu.jsx";
import { initials } from "../../utils/account.js";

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
      ? [{ id: "admin", label: "Admin Settings", run: () => navigate("/admin-settings") }]
      : []),
    { id: "sign-out", label: "Sign out", danger: true, run: onSignOut },
  ];
  return (
    <header className="topbar">
      <label className="search-field">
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
      <AccountMenu label="User menu" className="avatar-button" actions={userActions} below>
        {initials(account)}
      </AccountMenu>
    </header>
  );
}
