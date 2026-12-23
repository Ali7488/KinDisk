import { useState } from "react";
import Icon from "./Icon.jsx";
import { fileType, itemPath } from "./lib/files.js";
import { formatBytes } from "./lib/format.js";
import { TRASH_DAYS } from "./lib/trash.js";

export default function TrashPage({ entries, items, onRestore, onPurge }) {
  // Deleting forever cannot be undone, so it takes a second press.
  const [confirming, setConfirming] = useState(null);
  return (
    <>
      <h1 className="page-heading">Trash</h1>
      <p className="trash-note">Items are deleted forever after {TRASH_DAYS} days.</p>
      {entries.length === 0 ? (
        <div className="empty-state">
          <h2>Trash is empty</h2>
        </div>
      ) : (
        <table className="files-table trash-table" aria-label="Contents of Trash">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col" className="size-column">
                Size
              </th>
              <th scope="col" className="modified-column">
                Time left
              </th>
              <th scope="col" className="trash-actions">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((item) => {
              const type = fileType(item);
              const sure = confirming === item.id;
              return (
                <tr key={item.id}>
                  <td>
                    <div className="name-cell">
                      <Icon
                        className={`file-glyph type-${type.toLowerCase()}`}
                        name={type.toLowerCase()}
                      />
                      <div className="name-detail">
                        <span className="file-name" title={item.name}>
                          {item.name}
                        </span>
                        <small className="item-path">{itemPath(item, items)}</small>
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
                          sure
                            ? `Confirm deleting ${item.name} forever`
                            : `Delete ${item.name} forever`
                        }
                        onClick={() => (sure ? onPurge(item.id) : setConfirming(item.id))}
                        onBlur={() => setConfirming(null)}
                      >
                        {sure ? "Confirm" : "Delete forever"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
