import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";

export default function NewFolderDialog({ onCreate, onClose }) {
  const dialog = useRef(null);
  const nameInput = useRef(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
    nameInput.current.focus();
  }, []);

  function close() {
    if (pending) return;
    dialog.current.close();
    onClose();
  }

  async function submit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Enter a folder name.");
      return;
    }
    setPending(true);
    try {
      await onCreate(name.trim());
      dialog.current.close();
      onClose();
    } catch {
      setError("The folder could not be created. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="folder-dialog"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <form onSubmit={submit}>
        <div className="dialog-heading">
          <h2 id="dialog-title">New folder</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Close dialog"
            onClick={close}
            disabled={pending}
          >
            <Icon name="close" />
          </button>
        </div>
        <label htmlFor="folder-name">Folder name</label>
        <input
          id="folder-name"
          ref={nameInput}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          maxLength={120}
          disabled={pending}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "folder-error" : undefined}
        />
        {error && (
          <p id="folder-error" className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="plain-button" onClick={close} disabled={pending}>
            Cancel
          </button>
          <button type="submit" className="primary-button" disabled={pending}>
            {pending ? "Creating…" : "Create folder"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
