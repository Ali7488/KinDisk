import styles from "./Breadcrumbs.module.css";

export default function Breadcrumbs({ title, ancestors, onOpen }) {
  return (
    <nav className={styles.breadcrumbs} aria-label="Folder path">
      <ol>
        <li>
          <button onClick={() => onOpen(null)}>{title}</button>
        </li>
        {ancestors.map((ancestor, index) => (
          <li key={ancestor.id}>
            <span aria-hidden="true">/</span>
            {index === ancestors.length - 1 ? (
              <span className={styles.current} aria-current="location">
                {ancestor.name}
              </span>
            ) : (
              <button onClick={() => onOpen(ancestor.id)}>{ancestor.name}</button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
