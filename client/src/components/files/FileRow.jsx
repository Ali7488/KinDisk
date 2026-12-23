import Icon from "../icons/Icon.jsx";
import FileGlyph from "../icons/FileGlyph.jsx";
import { usePreferences } from "../../context/Preferences.jsx";
import { fileType } from "../../utils/files.js";
import { formatBytes, formatTimestamp } from "../../utils/format.js";

export default function FileRow({
  item,
  selected,
  path,
  now,
  onPress,
  onPressName,
  onOpen,
  onToggle,
  onMenu,
  onDelete,
}) {
  const { preferences } = usePreferences();
  const type = fileType(item);
  return (
    <tr
      className={selected ? "is-selected" : ""}
      tabIndex={0}
      onClick={(event) => onPress(event, item.id)}
      onDoubleClick={(event) => onOpen(event, item)}
      onContextMenu={(event) => onMenu(event, item)}
      onKeyDown={(event) => {
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))
          onMenu(event, item, true);
        else if (event.key === "Delete" && onDelete) onDelete(item);
        else if (event.target === event.currentTarget && event.key === "Enter") onOpen(event, item);
        else if (event.target === event.currentTarget && event.key === " ") {
          event.preventDefault();
          onToggle(item.id);
        }
      }}
    >
      <td>
        <div className="name-cell">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggle(item.id)}
            aria-label={`Select ${item.name}`}
          />
          <FileGlyph type={type} />
          <div className="name-detail">
            {item.kind === "Folder" ? (
              <button
                className="folder-link"
                title={item.name}
                onClick={(event) => onPressName(event, item.id)}
              >
                {item.name}
              </button>
            ) : (
              <span className="file-name" title={item.name}>
                {item.name}
              </span>
            )}
            <span className="sr-only">{type}</span>
            {path && <small className="item-path">{path}</small>}
            {item.local && <small className="local-note">Not saved</small>}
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
