import { useState } from "react";
import ConfirmDialog from "../../components/dialogs/ConfirmDialog.jsx";
import TrashRow from "./TrashRow.jsx";
import { filledFolders, itemPath } from "../../utils/files.js";
import { TRASH_DAYS } from "../../utils/trash.js";
import styles from "./TrashPage.module.css";

export default function TrashPage({ entries, items, onRestore, onPurge }) {
  // What is waiting on an answer: one entry, or "all". Neither can be undone.
  const [pending, setPending] = useState(null);
  const all = pending === "all";
  const filled = filledFolders(items);
  return (
    <>
      <h1 className="page-heading">Trash</h1>
      <div className={styles.bar}>
        <p className={styles.note}>Items are deleted forever after {TRASH_DAYS} days.</p>
        {entries.length > 0 && (
          <button
            type="button"
            className="secondary-button is-danger"
            onClick={() => setPending("all")}
          >
            Empty Trash
          </button>
        )}
      </div>
      {entries.length === 0 ? (
        <div className="empty-state">
          <h2>Trash is empty</h2>
        </div>
      ) : (
        <table className={`files-table ${styles.table}`} aria-label="Contents of Trash">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col" className="size-column">
                Size
              </th>
              <th scope="col" className="modified-column">
                Time left
              </th>
              <th scope="col" className={styles.actions}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((item) => (
              <TrashRow
                key={item.id}
                item={item}
                empty={!filled.has(item.id)}
                path={itemPath(item, items)}
                onRestore={onRestore}
                onDelete={setPending}
              />
            ))}
          </tbody>
        </table>
      )}
      {pending && (
        <ConfirmDialog
          title={all ? "Empty Trash?" : "Are you sure?"}
          message={`${all ? "Everything in Trash" : pending.name} will be deleted permanently.`}
          confirmLabel="Delete Permanently"
          delay={all ? 5 : 0}
          onConfirm={() => onPurge((all ? entries : [pending]).map((item) => item.id))}
          onClose={() => setPending(null)}
        />
      )}
    </>
  );
}
