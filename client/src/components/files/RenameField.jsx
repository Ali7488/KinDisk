import { useEffect, useId, useRef, useState } from "react";
import { baseNameLength, validateName } from "../../utils/files.js";
import styles from "./RenameField.module.css";

// Replaces the name in a row. Enter or clicking away saves, Escape cancels, and the box stays
// open while the name is refused. `onLateError` gets a refusal that arrives after the row is gone.
export default function RenameField({ item, onSave, onClose, onLateError }) {
  const input = useRef(null);
  const busy = useRef(false);
  const errorId = useId();
  const [name, setName] = useState(item.name),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false);

  const [selected] = useState(() => baseNameLength(item));
  useEffect(() => {
    input.current.focus();
    input.current.setSelectionRange(0, selected);
  }, [selected]);

  function finish(refocus) {
    busy.current = true;
    onClose(refocus);
  }
  async function save(refocus) {
    if (busy.current) return;
    const next = name.trim();
    if (name === item.name || next === item.name) return finish(refocus);
    const invalid = validateName(name, item.kind);
    if (invalid) return setError(invalid);
    busy.current = true;
    setError("");
    setSaving(true);
    try {
      await onSave(item, next);
      onClose(refocus);
    } catch (caught) {
      busy.current = false;
      if (!input.current) return onLateError(item, caught);
      setSaving(false);
      setError(caught.message);
    }
  }
  function keys(event) {
    // Delete, Space and the menu keys belong to the text here, not to the row.
    event.stopPropagation();
    if (event.key === "Enter") {
      event.preventDefault();
      void save(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      if (!busy.current) finish(true);
    }
  }
  return (
    <div
      className={styles.field}
      onKeyDown={keys}
      onContextMenu={(event) => event.stopPropagation()}
    >
      <input
        ref={input}
        type="text"
        value={name}
        maxLength={120}
        readOnly={saving}
        aria-label={`New name for ${item.name}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => {
          setName(event.target.value);
          setError("");
        }}
        onBlur={() => {
          // Switching windows also blurs the box, but leaves it the active element.
          if (document.activeElement !== input.current) void save(false);
        }}
      />
      {error && (
        <p id={errorId} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
