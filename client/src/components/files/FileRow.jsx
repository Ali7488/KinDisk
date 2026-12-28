import { useRef } from "react";
import RenameField from "./RenameField.jsx";
import Icon from "../icons/Icon.jsx";
import FileGlyph from "../icons/FileGlyph.jsx";
import { useUserPreferences } from "../../context/UserPreferences.jsx";
import { fileType } from "../../utils/files.js";
import { formatBytes, formatTimestamp } from "../../utils/format.js";
import styles from "./NameCell.module.css";

export default function FileRow({
  item,
  selected,
  empty,
  path,
  now,
  onPress,
  onPressName,
  onOpen,
  onDoubleClick,
  onToggle,
  onMenu,
  onDelete,
  renaming,
  onRename,
  onSaveName,
  onRenameEnd,
  onRenameLateError,
  drag,
}) {
  const { preferences } = useUserPreferences();
  const type = fileType(item);
  const row = useRef(null);
  return (
    <tr
      ref={row}
      {...drag}
      className={`${selected ? "is-selected" : ""} ${drag?.className ?? ""}`}
      tabIndex={0}
      onClick={(event) => onPress(event, item)}
      onDoubleClick={(event) => onDoubleClick(event, item)}
      onContextMenu={(event) => onMenu(event, item)}
      onKeyDown={(event) => {
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))
          onMenu(event, item, true);
        else if (event.key === "Delete" && onDelete) onDelete(item);
        else if (event.key === "F2" && onRename) {
          event.preventDefault();
          onRename(item);
        } else if (event.target === event.currentTarget && event.key === "Enter") onOpen(item);
        else if (event.target === event.currentTarget && event.key === " ") {
          event.preventDefault();
          onToggle(item.id);
        }
      }}
    >
      <td>
        <div className={styles.cell}>
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggle(item.id)}
            aria-label={`Select ${item.name}`}
          />
          <FileGlyph type={type} empty={empty} />
          <div className={styles.detail}>
            {renaming ? (
              <RenameField
                item={item}
                onSave={onSaveName}
                onLateError={onRenameLateError}
                onClose={(refocus) => {
                  onRenameEnd(item);
                  if (refocus) row.current?.focus();
                }}
              />
            ) : (
              <button
                type="button"
                className={item.kind === "Folder" ? "folder-link" : "file-name"}
                title={item.name}
                onClick={(event) => onPressName(event, item)}
              >
                {item.name}
              </button>
            )}
            <span className="sr-only">{type}</span>
            {path && <small className={styles.path}>{path}</small>}
            {item.local && <small className={styles.localNote}>Not saved</small>}
          </div>
        </div>
      </td>
      <td className="type-column" aria-hidden="true">
        {type}
      </td>
      <td className="size-column">{item.kind === "Folder" ? "—" : formatBytes(item.sizeBytes)}</td>
      <td className="modified-column">
        <time
          dateTime={
            Number.isFinite(new Date(item.createdAt).getTime())
              ? new Date(item.createdAt).toISOString()
              : undefined
          }
          title={formatTimestamp(item.createdAt, {
            style: "exact",
            clock: preferences.clock,
          })}
        >
          {formatTimestamp(item.createdAt, {
            style: preferences.timestamps,
            clock: preferences.clock,
            now,
          })}
        </time>
      </td>
      <td className="actions-column">
        <button
          className="icon-button"
          aria-label={`Actions for ${item.name}`}
          aria-haspopup="menu"
          onClick={(event) => onMenu(event, item, true)}
        >
          <Icon name="more" />
        </button>
      </td>
    </tr>
  );
}
