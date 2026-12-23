import { useState } from "react";
import TrashRow from "./TrashRow.jsx";
import { itemPath } from "../../utils/files.js";
import { TRASH_DAYS } from "../../utils/trash.js";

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
            {entries.map((item) => (
              <TrashRow
                key={item.id}
                item={item}
                path={itemPath(item, items)}
                confirming={confirming === item.id}
                onConfirming={setConfirming}
                onRestore={onRestore}
                onPurge={onPurge}
              />
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
