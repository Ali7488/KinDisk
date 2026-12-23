import Icon from "../icons/Icon.jsx";
import styles from "./FileToolbar.module.css";

export default function FileToolbar({ count, showSelect, selecting, onSelect, onAdd }) {
  return (
    <div className={styles.toolbar}>
      {showSelect && (
        <button
          type="button"
          className={`secondary-button ${styles.select}`}
          aria-pressed={selecting}
          onClick={onSelect}
        >
          {selecting ? "Done" : "Select"}
        </button>
      )}
      <span className={styles.count}>
        {count == null ? "" : `${count} ${count === 1 ? "item" : "items"}`}
      </span>
      {onAdd && (
        <button className="primary-button" aria-haspopup="menu" onClick={onAdd}>
          <Icon name="plus" />
          Add
        </button>
      )}
    </div>
  );
}
