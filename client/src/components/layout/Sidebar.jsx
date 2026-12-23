import Brand from "../brand/Brand.jsx";
import Icon from "../icons/Icon.jsx";
import AccountMenu from "../menus/AccountMenu.jsx";
import StorageMeter from "../storage/StorageMeter.jsx";
import NavLink from "./NavLink.jsx";
import { pages, trashPage } from "../../app/pages.js";

export default function Sidebar({
  path,
  link,
  collapsed,
  onToggle,
  storage,
  trashBytes,
  onSwitchAccount,
  onSignOut,
}) {
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const shared = { path, link, collapsed };
  return (
    <aside className="rail" aria-label="Workspace">
      <div className="rail-head">
        <Brand compact={collapsed} />
        <button
          type="button"
          className="rail-toggle"
          aria-label={toggleLabel}
          title={toggleLabel}
          aria-expanded={!collapsed}
          onClick={onToggle}
        >
          <Icon name="chevron" />
        </button>
      </div>
      <div className="rail-scroll">
        <nav aria-label="Main navigation">
          {pages.map((page) => (
            <NavLink key={page[0]} page={page} {...shared} />
          ))}
        </nav>
        <div className="rail-foot">
          <NavLink page={trashPage} className="trash-link" {...shared} />
          <AccountMenu
            actions={[
              { id: "switch", label: "Switch account", run: onSwitchAccount },
              { id: "sign-out", label: "Sign out", run: onSignOut },
            ]}
          >
            <Icon name="user" />
            <span className="nav-label">Account</span>
          </AccountMenu>
        </div>
        <StorageMeter
          used={storage?.used ?? null}
          total={storage?.total ?? null}
          breakdown={storage?.breakdown}
          trash={trashBytes}
        />
      </div>
    </aside>
  );
}
