import { useState } from "react";

// Marks a drag that started on a row. useFileDrop only reacts to "Files", which is the desktop.
const FILE_DRAG = "application/x-kindisk-file";
const isRowDrag = (event) => [...(event.dataTransfer?.types ?? [])].includes(FILE_DRAG);

// Drags one file onto a folder. `null` is the top level.
export function useFileMove(onMove) {
  const [file, setFile] = useState(null);
  const [over, setOver] = useState(undefined);

  function end() {
    setFile(null);
    setOver(undefined);
  }
  function source(item) {
    return {
      draggable: true,
      onDragStart(event) {
        event.dataTransfer.setData(FILE_DRAG, item.id);
        event.dataTransfer.effectAllowed = "move";
        setFile(item);
      },
      onDragEnd: end,
    };
  }
  function target(folderId) {
    if (!file || file.parent === folderId) return {};
    function hover(event) {
      if (!isRowDrag(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      setOver(folderId);
    }
    return {
      className: `is-drop-target ${over === folderId ? "is-drop-over" : ""}`,
      onDragEnter: hover,
      onDragOver: hover,
      onDragLeave(event) {
        if (isRowDrag(event) && !event.currentTarget.contains(event.relatedTarget))
          setOver((current) => (current === folderId ? undefined : current));
      },
      onDrop(event) {
        if (!isRowDrag(event)) return;
        event.preventDefault();
        event.stopPropagation();
        end();
        onMove(file, folderId);
      },
    };
  }
  return { source, target };
}
