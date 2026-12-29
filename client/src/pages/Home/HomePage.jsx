import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useFileNavigation } from "../../app/useFileNavigation.js";
import FileGlyph from "../../components/icons/FileGlyph.jsx";
import Spinner from "../../components/feedback/Spinner.jsx";
import { useUserData } from "../../context/UserDataContext.jsx";
import { useUserPreferences } from "../../context/UserPreferences.jsx";
import { fileType, filledFolders, itemPath } from "../../utils/files.js";
import { formatTimestamp } from "../../utils/format.js";
import { recentItems } from "./utils.js";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const navigate = useNavigate();
  const { openFile, changeLocation } = useFileNavigation();
  const { preferences } = useUserPreferences();
  const { contents, loadContents } = useUserData();
  const { items, loading, error } = contents;
  useEffect(() => {
    void loadContents();
  }, [loadContents]);
  const recent = recentItems(items);
  const filled = filledFolders(items);
  const order = recent.filter((item) => item.kind !== "Folder").map((item) => item.id);
  return (
    <>
      <h1 className="page-heading">Home</h1>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <h2 className={styles.title}>Recent files</h2>
      {loading ? (
        <Spinner loading />
      ) : recent.length === 0 ? (
        !error && (
          <div className={styles.none}>
            <h3>No Recent Files</h3>
            <button type="button" className="primary-button" onClick={() => navigate("/")}>
              Add your first files
            </button>
          </div>
        )
      ) : (
        <ul className={styles.grid} aria-label="Recent files">
          {recent.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={styles.card}
                title={item.name}
                onClick={() =>
                  item.kind === "Folder"
                    ? changeLocation({ folder: item.id })
                    : openFile(item.id, order)
                }
              >
                <FileGlyph type={fileType(item)} empty={!filled.has(item.id)} />
                <span className={styles.name}>{item.name}</span>
                <small>{itemPath(item, items, "My Files")}</small>
                {item.createdAt && (
                  <small>
                    {formatTimestamp(item.createdAt, {
                      style: preferences.timestamps,
                      clock: preferences.clock,
                    })}
                  </small>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
