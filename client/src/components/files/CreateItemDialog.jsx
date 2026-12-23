import { useEffect, useRef, useState } from "react";
import Icon from "../icons/Icon.jsx";
import { validateName } from "../../utils/files.js";
import frame from "../dialogs/Dialog.module.css";
import styles from "./CreateItemDialog.module.css";
export default function CreateItemDialog({ kind, onCreate, onClose }) {
  const dialog = useRef(null),
    input = useRef(null);
  const [name, setName] = useState(""),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false);
  const noun = kind.toLowerCase();
  useEffect(() => {
    dialog.current.showModal();
    input.current.focus();
  }, []);
  function close() {
    if (!pending) {
      dialog.current.close();
      onClose();
    }
  }
  async function submit(event) {
    event.preventDefault();
    const invalid = validateName(name, kind);
    if (invalid) {
      setError(invalid);
      return;
    }
    setPending(true);
    try {
      await onCreate(name.trim());
      dialog.current.close();
      onClose();
    } catch {
      setError(`The ${noun} could not be created. Try again.`);
    } finally {
      setPending(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className={`${frame.dialog} ${styles.form}`}
      aria-labelledby="create-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <form onSubmit={submit}>
        <div className={styles.heading}>
          <h2 id="create-title">Create {noun}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Close dialog"
            disabled={pending}
            onClick={close}
          >
            <Icon name="close" />
          </button>
        </div>
        <label htmlFor="item-name">
          {kind} name{kind === "File" ? " (include extension)" : ""}
        </label>
        <input
          ref={input}
          id="item-name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          maxLength={120}
          disabled={pending}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "item-error" : undefined}
        />
        {error && (
          <p id="item-error" role="alert" className="field-error">
            {error}
          </p>
        )}
        <div className={frame.actions}>
          <button type="button" className="secondary-button" disabled={pending} onClick={close}>
            Cancel
          </button>
          <button className="primary-button" disabled={pending}>
            {pending ? "Creating…" : `Create ${noun}`}
          </button>
        </div>
      </form>
    </dialog>
  );
}
