import { NavLink as RouterNavLink } from "react-router";
import Icon from "../icons/Icon.jsx";
import styles from "./NavLink.module.css";

// The router adds aria-current="page" to the link of the current page, which the CSS highlights.
export default function NavLink({ page, collapsed, danger = false }) {
  const [href, label, icon] = page;
  return (
    <RouterNavLink
      to={href}
      className={`${styles.item} ${danger ? styles.danger : ""}`}
      aria-label={label}
      title={collapsed ? label : undefined}
    >
      <Icon name={icon} />
      <span className={styles.label}>{label}</span>
    </RouterNavLink>
  );
}
