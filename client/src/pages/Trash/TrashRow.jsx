import { useState } from "react";
import FileGlyph from "../../components/icons/FileGlyph.jsx";
import { useUserPreferences } from "../../context/UserPreferences.jsx";
import { fileType } from "../../utils/files.js";
import { formatBytes, formatTimestamp } from "../../utils/format.js";
import nameCell from "../../components/files/NameCell.module.css";
import styles from "./TrashPage.module.css";

export default function TrashRow({ item, path, onRestore, onDelete }) {
  const { preferences } = useUserPreferences();
  const [restoring, setRestoring] = useState(false);
  async function restore() {
    setRestoring(true);
    await onRestore();
    setRestoring(false);
  }
  return (
    <tr>
      <td>
        <div className={nameCell.cell}>
          <FileGlyph type={fileType(item)} />
          <div className={nameCell.detail}>
            <span className="file-name" title={item.name}>
              {item.name}
            </span>
            {path && <small className={nameCell.path}>{path}</small>}
          </div>
        </div>
      </td>
      <td className="size-column">{formatBytes(item.bytes ?? item.sizeBytes)}</td>
      <td className="modified-column">
        {item.daysLeft == null
          ? formatTimestamp(item.deletedAt, {
              style: preferences.timestamps,
              clock: preferences.clock,
            })
          : `${item.daysLeft} ${item.daysLeft === 1 ? "day" : "days"} left`}
      </td>
      <td className={styles.actions}>
        <div>
          <button
            type="button"
            className="secondary-button"
            aria-label={`Restore ${item.name}`}
            disabled={restoring}
            onClick={restore}
          >
            Restore
          </button>
          <button
            type="button"
            className="secondary-button is-danger"
            aria-label={`Delete ${item.name} forever`}
            disabled={!onDelete}
            title={onDelete ? undefined : "Not available yet"}
            onClick={onDelete}
          >
            Delete forever
          </button>
        </div>
      </td>
    </tr>
  );
}
