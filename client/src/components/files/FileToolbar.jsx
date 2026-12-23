import Icon from "../icons/Icon.jsx";

export default function FileToolbar({ count, showSelect, selecting, onSelect, onAdd }) {
  return (
    <div className="file-toolbar">
      {showSelect && (
        <button
          type="button"
          className="secondary-button select-toggle"
          aria-pressed={selecting}
          onClick={onSelect}
        >
          {selecting ? "Done" : "Select"}
        </button>
      )}
      <span className="view-label">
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
