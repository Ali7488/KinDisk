import { useCallback, useRef, useState } from "react";

// Opens a menu at the pointer, or beside the element when it was opened from the keyboard, and
// gives focus back to that element when it closes.
export function useContextMenu() {
  const [menu, setMenu] = useState(null);
  const opener = useRef(null);
  const restoreFocus = useCallback(() => opener.current?.focus(), []);
  const close = useCallback(
    (restore = true) => {
      setMenu(null);
      if (restore) restoreFocus();
    },
    [restoreFocus],
  );
  function open(event, actions, label, keyboard = false) {
    event.preventDefault();
    event.stopPropagation();
    opener.current = event.currentTarget;
    const rect = event.currentTarget.getBoundingClientRect();
    setMenu({
      x: keyboard ? rect.left + 12 : event.clientX,
      y: keyboard ? rect.top + 24 : event.clientY,
      actions,
      label,
      pointer: event.detail > 0 || event.button === 2,
    });
  }
  return { menu, open, close, restoreFocus };
}
