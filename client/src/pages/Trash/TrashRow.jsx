import FileGlyph from "../../components/icons/FileGlyph.jsx";
import { fileType } from "../../utils/files.js";
import { formatBytes } from "../../utils/format.js";

export default function TrashRow({ item, path, confirming, onConfirming, onRestore, onPurge }) {
  return (
    <tr>
      <td>
        <div className="name-cell">
          <FileGlyph type={fileType(item)} />
          <div className="name-detail">
            <span className="file-name" title={item.name}>
              {item.name}
            </span>
            <small className="item-path">{path}</small>
          </div>
        </div>
      </td>
      <td className="size-column">{formatBytes(item.bytes)}</td>
      <td className="modified-column">
        {item.daysLeft} {item.daysLeft === 1 ? "day" : "days"} left
      </td>
      <td className="trash-actions">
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
            aria-label={
              confirming ? `Confirm deleting ${item.name} forever` : `Delete ${item.name} forever`
            }
            onClick={() => (confirming ? onPurge(item.id) : onConfirming(item.id))}
            onBlur={() => onConfirming(null)}
          >
            {confirming ? "Confirm" : "Delete forever"}
          </button>
        </div>
      </td>
    </tr>
  );
}
