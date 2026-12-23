import Icon from "../icons/Icon.jsx";

export default function NavLink({ page, path, collapsed, link, className = "" }) {
  const [href, label, icon] = page;
  return (
    <a
      href={href}
      className={`nav-item ${className}`}
      aria-label={label}
      title={collapsed ? label : undefined}
      aria-current={path === href ? "page" : undefined}
      onClick={(event) => link(event, href)}
    >
      <Icon name={icon} />
      <span className="nav-label">{label}</span>
    </a>
  );
}
