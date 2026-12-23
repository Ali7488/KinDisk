import Brand from "../brand/Brand.jsx";
import Icon from "../icons/Icon.jsx";
import StorageMeter from "../storage/StorageMeter.jsx";
import NavLink from "./NavLink.jsx";
import { accountPage, pages, trashPage } from "../../app/pages.js";
import styles from "./Sidebar.module.css";

export default function Sidebar({ path, link, collapsed, onToggle, storage, trashBytes }) {
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const shared = { path, link, collapsed };
  return (
    <aside className={styles.rail} aria-label="Workspace">
      <div className="rail-head">
        <Brand compact={collapsed} />
        <button
          type="button"
          className={styles.toggle}
          aria-label={toggleLabel}
          title={toggleLabel}
          aria-expanded={!collapsed}
          onClick={onToggle}
        >
          <Icon name="chevron" />
        </button>
      </div>
      <div className={styles.scroll}>
        <nav aria-label="Main navigation">
          {pages.map((page) => (
            <NavLink key={page[0]} page={page} {...shared} />
          ))}
        </nav>
        <div className={styles.foot}>
          <NavLink page={trashPage} danger {...shared} />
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
