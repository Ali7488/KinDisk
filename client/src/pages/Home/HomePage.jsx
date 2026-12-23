import FileGlyph from "../../components/icons/FileGlyph.jsx";
import Spinner from "../../components/feedback/Spinner.jsx";
import { useUserPreferences } from "../../context/UserPreferences.jsx";
import { fileType, itemPath, recentFiles } from "../../utils/files.js";
import { formatTimestamp } from "../../utils/format.js";
import styles from "./HomePage.module.css";

export default function HomePage({ items, loading, error, onOpenFile }) {
  const { preferences } = useUserPreferences();
  const recent = recentFiles(items);
  const order = recent.map((item) => item.id);
  return (
    <>
      <h1 className="page-heading">Home</h1>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <h2 className={styles.title}>Recent files</h2>
      {loading ? (
        <Spinner loading />
      ) : recent.length === 0 ? (
        <p className={styles.none}>No recent files.</p>
      ) : (
        <ul className={styles.grid} aria-label="Recent files">
          {recent.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={styles.card}
                title={item.name}
                onClick={() => onOpenFile(item.id, order)}
              >
                <FileGlyph type={fileType(item)} />
                <span className={styles.name}>{item.name}</span>
                <small>{itemPath(item, items, "My Files")}</small>
                <small>
                  {formatTimestamp(item.createdAt, {
                    style: preferences.timestamps,
                    clock: preferences.clock,
                  })}
                </small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
