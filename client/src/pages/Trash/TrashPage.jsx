import { useEffect, useState } from "react";
import ConfirmDialog from "../../components/dialogs/ConfirmDialog.jsx";
import MoveDialog from "../../components/files/MoveDialog.jsx";
import Spinner from "../../components/feedback/Spinner.jsx";
import { useUserData } from "../../context/UserDataContext.jsx";
import TrashRow from "./TrashRow.jsx";
import { trashedPath } from "./utils.js";
import styles from "./TrashPage.module.css";

const RESTORE = {
  action: "Restore",
  busy: "Restoring…",
  legend: "Restore to",
  note: "Its folder is in Trash. Choose where to restore it.",
};

export default function TrashPage() {
  const { contents, trash, loadContents, loadTrash, restore, purge } = useUserData();
  const [pending, setPending] = useState(null);
  const [homeless, setHomeless] = useState(null);
  const [failure, setFailure] = useState("");
  useEffect(() => {
    void loadContents();
    void loadTrash();
  }, [loadContents, loadTrash]);
  const { items, days, loading } = trash;
  const all = pending === "all";
  const known = [...contents.items, ...items];
  const error = failure || (trash.error && `Could not load Trash: ${trash.error}`);

  async function run(action) {
    setFailure("");
    try {
      await action();
    } catch (caught) {
      setFailure(caught.message);
    }
  }
  async function restoreItem(item) {
    try {
      await restore(item);
    } catch (caught) {
      if (caught.status !== 409) throw caught;
      setHomeless(item);
    }
  }
  return (
    <>
      <h1 className="page-heading">Trash</h1>
      <div className={styles.bar}>
        {days && <p className={styles.note}>Items are deleted forever after {days} days.</p>}
        {items.length > 0 && (
          <button
            type="button"
            className={`secondary-button is-danger ${styles.empty}`}
            disabled={!purge}
            title={purge ? undefined : "Not available yet"}
            onClick={() => setPending("all")}
          >
            Empty Trash
          </button>
        )}
      </div>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <Spinner loading={loading} label="Loading Trash" />
      {items.length > 0 ? (
        <table className={`files-table ${styles.table}`} aria-label="Contents of Trash">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col" className="size-column">
                Size
              </th>
              <th scope="col" className="modified-column">
                {days ? "Time left" : "Trashed"}
              </th>
              <th scope="col" className={styles.actions}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <TrashRow
                key={item.id}
                item={item}
                path={trashedPath(item, known)}
                onRestore={() => run(() => restoreItem(item))}
                onDelete={purge && (() => setPending(item))}
              />
            ))}
          </tbody>
        </table>
      ) : (
        !loading &&
        !trash.error && (
          <div className="empty-state">
            <h2>Trash is empty</h2>
          </div>
        )
      )}
      {homeless && (
        <MoveDialog
          file={homeless}
          items={contents.items}
          title="My Files"
          text={RESTORE}
          onMove={restore}
          onClose={() => setHomeless(null)}
        />
      )}
      {pending && (
        <ConfirmDialog
          title={all ? "Empty Trash?" : "Are you sure?"}
          message={`${all ? "Everything in Trash" : pending.name} will be deleted permanently.`}
          confirmLabel="Delete Permanently"
          delay={all ? 5 : 0}
          onConfirm={() => run(() => purge(all ? items : [pending]))}
          onClose={() => setPending(null)}
        />
      )}
    </>
  );
}
