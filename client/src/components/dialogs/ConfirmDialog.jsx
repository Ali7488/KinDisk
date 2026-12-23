import { useEffect, useRef, useState } from "react";
import styles from "./ConfirmDialog.module.css";
import frame from "./Dialog.module.css";

// A question before something destructive. Cancel has the focus, so Enter is the safe answer.
// With `delay`, the red button stays disabled for that many seconds and counts them down.
export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  delay = 0,
  onConfirm,
  onClose,
}) {
  const dialog = useRef(null),
    cancel = useRef(null);
  const [left, setLeft] = useState(delay);
  useEffect(() => {
    const opener = document.activeElement;
    dialog.current.showModal();
    cancel.current.focus();
    // The opener may be gone after confirming, such as a deleted row.
    return () => {
      if (opener?.isConnected) opener.focus();
      else document.getElementById("page-content")?.focus();
    };
  }, []);
  useEffect(() => {
    if (!delay) return;
    const timer = setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [delay]);
  return (
    <dialog
      ref={dialog}
      className={`${frame.dialog} ${styles.body}`}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <p id="confirm-message">{message}</p>
      {delay > 0 && (
        <div className={styles.countdown} aria-hidden="true">
          <span style={{ animationDuration: `${delay}s` }} />
        </div>
      )}
      <div className={frame.actions}>
        <button ref={cancel} type="button" className="secondary-button" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="danger-button"
          disabled={left > 0}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
          {left > 0 && ` (${left})`}
        </button>
      </div>
    </dialog>
  );
}
