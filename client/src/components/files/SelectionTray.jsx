import "./SelectionTray.module.css";

export default function SelectionTray({ count, onTrash, onClear }) {
  return (
    <div className="selection-tray" role="region" aria-label="Selection">
      <span>{count} selected</span>
      {onTrash && (
        <button className="secondary-button is-danger" onClick={onTrash}>
          Move to Trash
        </button>
      )}
      <button className="secondary-button" onClick={onClear}>
        Clear selection
      </button>
    </div>
  );
}
