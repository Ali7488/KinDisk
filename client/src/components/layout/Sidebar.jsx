import Brand from "../brand/Brand.jsx";
import Icon from "../icons/Icon.jsx";
import StorageMeter from "../storage/StorageMeter.jsx";
import NavLink from "./NavLink.jsx";
import { accountPage, pages, trashPage } from "../../app/pages.js";

export default function Sidebar({ path, link, collapsed, onToggle, storage, trashBytes }) {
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
          <NavLink page={accountPage} {...shared} />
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
