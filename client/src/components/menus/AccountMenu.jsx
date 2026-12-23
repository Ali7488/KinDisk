import { useCallback, useRef, useState } from "react";
import ContextMenu from "./ContextMenu.jsx";

// Navigation only until authentication exists: no session is started or ended here.
export default function AccountMenu({
  actions,
  label = "Account",
  className = "nav-item account-button",
  below = false,
  children,
}) {
  const button = useRef(null);
  const [position, setPosition] = useState(null);
  const close = useCallback((restore = true) => {
    setPosition(null);
    if (restore) button.current?.focus();
  }, []);
  function toggle(event) {
    const pointer = event.detail > 0;
    const rect = button.current.getBoundingClientRect();
    // Below the trigger the menu hangs from its right edge; the menu clamps itself to the window.
    const place = below
      ? { x: rect.right - 200, y: rect.bottom + 8 }
      : { x: rect.left, y: rect.top - 8, above: true };
    setPosition((current) => (current ? null : { ...place, pointer }));
  }
  return (
    <>
      <button
        ref={button}
        type="button"
        className={className}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={Boolean(position)}
        onPointerDown={(event) => event.nativeEvent.stopPropagation()}
        onClick={toggle}
      >
        {children}
      </button>
      {position && (
        <ContextMenu position={position} label={label} onClose={close} actions={actions} />
      )}
    </>
  );
}
