import { useRef, useState } from "react";

function isFileDrag(event) {
  return [...(event.dataTransfer?.types ?? [])].includes("Files");
}

// Drag-and-drop handlers for the file area. A drop never lets the browser open the file.
export function useFileDrop(enabled, onFiles) {
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);
  const handlers = {
    onDragEnter(event) {
      if (enabled && isFileDrag(event)) {
        event.preventDefault();
        depth.current++;
        setDragging(true);
      }
    },
    onDragOver(event) {
      if (enabled && isFileDrag(event)) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }
    },
    onDragLeave(event) {
      if (isFileDrag(event)) {
        event.preventDefault();
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setDragging(false);
      }
    },
    onDrop(event) {
      event.preventDefault();
      depth.current = 0;
      setDragging(false);
      if (enabled) onFiles(event.dataTransfer.files);
    },
  };
  return { dragging, handlers };
}
