import { useCallback, useEffect, useState } from "react";

// Selected ids and Select mode. Escape clears both unless a menu or dialog is using it.
export function useSelection(blocked) {
  const [selected, setSelected] = useState(new Set()),
    [selecting, setSelecting] = useState(false);
  const clear = useCallback(() => {
    setSelected(new Set());
    setSelecting(false);
  }, []);
  useEffect(() => {
    function escape(event) {
      if (event.key === "Escape" && !event.defaultPrevented && !blocked) clear();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [blocked, clear]);
  function toggle(id) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  return {
    selected,
    selecting,
    toggle,
    clear,
    only: (id) => setSelected(new Set([id])),
    reset: () => setSelected(new Set()),
    start: () => setSelecting(true),
  };
}
