import { useEffect, useRef } from "react";
import Icon from "../../components/icons/Icon.jsx";
import FileGlyph from "../../components/icons/FileGlyph.jsx";
import Spinner from "../../components/feedback/Spinner.jsx";
import Preview from "./Preview.jsx";
import { useUserData } from "../../context/UserDataContext.jsx";
import { fileType, findFile } from "../../utils/files.js";
import { neighbours } from "./utils.js";
import styles from "./FileViewer.module.css";

export default function FileViewer({ fileId, onShow, onClose }) {
  const { contents, sharedItems, loadContents } = useUserData();
  const items = [...contents.items, ...sharedItems];
  const item = findFile(items, fileId);
  const { previous, next } = neighbours(item, items, window.history.state?.order);
  const dialog = useRef(null);
  useEffect(() => {
    void loadContents();
  }, [loadContents]);
  useEffect(() => {
    const node = dialog.current;
    const opener = document.activeElement;
    node.showModal();
    node.focus();
    return () => {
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
      else if (event.target.closest?.("video,audio")) return;
      else if (event.key === "ArrowLeft" && previous) onShow(previous.id);
      else if (event.key === "ArrowRight" && next) onShow(next.id);
      else return;
      event.preventDefault();
    }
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
        ) : contents.loading ? (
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
