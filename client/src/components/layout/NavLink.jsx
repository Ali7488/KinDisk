import Icon from "../icons/Icon.jsx";
import styles from "./NavLink.module.css";

export default function NavLink({ page, path, collapsed, link, danger = false }) {
  const [href, label, icon] = page;
  return (
    <a
      href={href}
      className={`${styles.item} ${danger ? styles.danger : ""}`}
      aria-label={label}
      title={collapsed ? label : undefined}
      aria-current={path === href ? "page" : undefined}
      onClick={(event) => link(event, href)}
    >
      <Icon name={icon} />
      <span className={styles.label}>{label}</span>
    </a>
  );
}
