import FileGlyph from "../../components/icons/FileGlyph.jsx";
import { fileType } from "../../utils/files.js";
import { formatBytes } from "../../utils/format.js";
import nameCell from "../../components/files/NameCell.module.css";
import styles from "./TrashPage.module.css";

export default function TrashRow({ item, empty, path, onRestore, onDelete }) {
  return (
    <tr>
      <td>
        <div className={nameCell.cell}>
          <FileGlyph type={fileType(item)} empty={empty} />
          <div className={nameCell.detail}>
            <span className="file-name" title={item.name}>
              {item.name}
            </span>
            <small className={nameCell.path}>{path}</small>
          </div>
        </div>
      </td>
      <td className="size-column">{formatBytes(item.bytes)}</td>
      <td className="modified-column">
        {item.daysLeft} {item.daysLeft === 1 ? "day" : "days"} left
      </td>
      <td className={styles.actions}>
        <div>
          <button
            type="button"
            className="secondary-button"
            aria-label={`Restore ${item.name}`}
            onClick={() => onRestore(item.id)}
          >
            Restore
          </button>
          <button
            type="button"
            className="secondary-button is-danger"
            aria-label={`Delete ${item.name} forever`}
            onClick={() => onDelete(item)}
          >
            Delete forever
          </button>
        </div>
      </td>
    </tr>
  );
}
