import styles from "./Breadcrumbs.module.css";

// `dropTarget` returns the props that let a file be dropped on a folder.
export default function Breadcrumbs({ title, ancestors, onOpen, dropTarget }) {
  return (
    <nav className={styles.breadcrumbs} aria-label="Folder path">
      <ol>
        <li>
          <button onClick={() => onOpen(null)} {...dropTarget(null)}>
            {title}
          </button>
        </li>
        {ancestors.map((ancestor, index) => (
          <li key={ancestor.id}>
            <span aria-hidden="true">/</span>
            {index === ancestors.length - 1 ? (
              <span className={styles.current} aria-current="location">
                {ancestor.name}
              </span>
            ) : (
              <button onClick={() => onOpen(ancestor.id)} {...dropTarget(ancestor.id)}>
                {ancestor.name}
              </button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
