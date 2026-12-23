import { useCallback, useRef, useState } from "react";
import ContextMenu from "./ContextMenu.jsx";

export default function AccountMenu({ actions, label, className, children }) {
  const button = useRef(null);
  const [position, setPosition] = useState(null);
  const close = useCallback((restore = true) => {
    setPosition(null);
    if (restore) button.current?.focus();
  }, []);
  function toggle(event) {
    const pointer = event.detail > 0;
    const rect = button.current.getBoundingClientRect();
    const place = { x: rect.right - 200, y: rect.bottom + 8 };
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
