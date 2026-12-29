import { useEffect, useRef, useState } from "react";
import { folderTree } from "../../utils/files.js";
import frame from "../dialogs/Dialog.module.css";
import styles from "./MoveDialog.module.css";

const MOVE = { action: "Move", busy: "Moving…", legend: "Move to" };

export default function MoveDialog({ file, items, title, text = MOVE, onMove, onClose }) {
  const dialog = useRef(null),
    cancel = useRef(null);
  // undefined means nothing is chosen yet, because null is the top level.
  const [chosen, setChosen] = useState(undefined),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false);
  // Without the folder being moved, the tree does not reach what is inside it either.
  const others = items.filter((item) => item.id !== file.id);
  const folders = [{ id: null, name: title, path: title, depth: 0 }, ...folderTree(others, title)];
  const hasTarget = folders.some((folder) => folder.id !== file.parent);
  useEffect(() => {
    const opener = document.activeElement;
    dialog.current.showModal();
    (dialog.current.querySelector("input:not(:disabled)") ?? cancel.current).focus();
    return () => {
      if (opener?.isConnected) opener.focus();
      else document.getElementById("page-content")?.focus();
    };
  }, []);
  async function submit(event) {
    event.preventDefault();
    setPending(true);
    try {
      await onMove(file, chosen);
      onClose();
    } catch (caught) {
      setError(caught.message);
      setPending(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className={`${frame.dialog} ${styles.body}`}
      aria-labelledby="move-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
    >
      <form onSubmit={submit}>
        <h2 id="move-title">
          {text.action} {file.name}
        </h2>
        {text.note && <p className={styles.note}>{text.note}</p>}
        {hasTarget ? (
          <fieldset className={styles.folders} disabled={pending}>
            <legend className="sr-only">{text.legend}</legend>
            {folders.map((folder) => (
              <label key={folder.id ?? "top"} style={{ "--depth": folder.depth }}>
                <input
                  type="radio"
                  name="folder"
                  aria-label={folder.path}
                  checked={chosen === folder.id}
                  disabled={folder.id === file.parent}
                  onChange={() => {
                    setChosen(folder.id);
                    setError("");
                  }}
                />
                <span className={styles.name}>{folder.name}</span>
                {folder.id === file.parent && <span className={styles.current}>Current</span>}
              </label>
            ))}
          </fieldset>
        ) : (
          <p className={styles.empty}>There are no other folders yet.</p>
        )}
        {error && (
          <p role="alert" className="field-error">
            {error}
          </p>
        )}
        <div className={frame.actions}>
          <button
            ref={cancel}
            type="button"
            className="secondary-button"
            disabled={pending}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="primary-button" disabled={pending || chosen === undefined}>
            {pending ? text.busy : text.action}
          </button>
        </div>
      </form>
    </dialog>
  );
}
