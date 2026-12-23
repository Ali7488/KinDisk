import { useEffect, useRef } from "react";
import Icon from "../../components/icons/Icon.jsx";
import FileGlyph from "../../components/icons/FileGlyph.jsx";
import Spinner from "../../components/feedback/Spinner.jsx";
import Preview from "./Preview.jsx";
import { fileType } from "../../utils/files.js";
import styles from "./FileViewer.module.css";

// Full screen over the list it was opened from. `previous` and `next` are undefined at the ends.
export default function FileViewer({ item, loading, previous, next, onShow, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    const opener = document.activeElement;
    node.showModal();
    node.focus();
    return () => {
      // Everything outside a modal dialog is inert, so close it before handing focus back.
      node.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);
  useEffect(() => {
    document.title = `${item?.name ?? "File"} · KinDisk`;
  }, [item?.name]);
  useEffect(() => {
    function keys(event) {
      if (event.key === "Escape") onClose();
      // A focused player keeps its arrow keys for seeking.
      else if (event.target.closest?.("video,audio")) return;
      else if (event.key === "ArrowLeft" && previous) onShow(previous.id);
      else if (event.key === "ArrowRight" && next) onShow(next.id);
      else return;
      event.preventDefault();
    }
    // Capture, so the list underneath sees the key as already handled.
    window.addEventListener("keydown", keys, true);
    return () => window.removeEventListener("keydown", keys, true);
  }, [previous, next, onShow, onClose]);
  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      tabIndex={-1}
      aria-label={item?.name ?? "File viewer"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <header className={styles.bar}>
        {item && <FileGlyph type={fileType(item)} />}
        <h1 className={styles.name}>{item?.name}</h1>
        <button type="button" className="icon-button" aria-label="Close" onClick={onClose}>
          <Icon name="close" />
        </button>
      </header>
      <div className={styles.stage}>
        {item ? (
          <Preview key={item.id} item={item} onBack={onClose} />
        ) : loading ? (
          <Spinner loading />
        ) : (
          <p className={styles.message}>This file is not available</p>
        )}
      </div>
      {[
        ["previous", previous, "Previous file"],
        ["next", next, "Next file"],
      ].map(([side, target, label]) => (
        <button
          key={side}
          type="button"
          className={`${styles.step} ${styles[side]}`}
          aria-label={label}
          disabled={!target}
          onClick={() => onShow(target.id)}
        >
          <Icon name="chevron" />
        </button>
      ))}
    </dialog>
  );
}
