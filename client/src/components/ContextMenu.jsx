import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
export default function ContextMenu({ position, actions, onClose, label }) {
  const menu = useRef(null);
  useLayoutEffect(() => {
    const el = menu.current,
      rect = el.getBoundingClientRect();
    el.style.left = `${Math.max(8, Math.min(position.x, innerWidth - rect.width - 8))}px`;
    el.style.top = `${Math.max(8, Math.min(position.y, innerHeight - rect.height - 8))}px`;
    if (position.above) el.style.top = `${Math.max(8, position.y - rect.height)}px`;
    // A mouse user has not chosen anything yet, so only keyboard opening lands on an item.
    if (position.pointer) el.focus();
    else el.querySelector("button")?.focus();
  }, [position]);
  useEffect(() => {
    function outside(event) {
      if (!menu.current?.contains(event.target)) onClose(false);
    }
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [onClose]);
  function keys(event) {
    const buttons = [...menu.current.querySelectorAll("button")],
      index = buttons.indexOf(document.activeElement);
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      // From the menu itself (opened by mouse), Up starts at the last item.
      const from = index < 0 && event.key === "ArrowUp" ? 0 : index;
      buttons[
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? buttons.length - 1
            : (from + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length
      ]?.focus();
    } else if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
    }
  }
  return createPortal(
    <div
      ref={menu}
      className="context-menu"
      role="menu"
      tabIndex={-1}
      aria-label={label}
      onKeyDown={keys}
      onContextMenu={(event) => event.preventDefault()}
    >
      {actions.map((action) => (
        <button
          role="menuitem"
          key={action.id}
          className={action.danger ? "is-danger" : undefined}
          onClick={() => {
            onClose(true);
            action.run();
          }}
        >
          {action.label}
        </button>
      ))}
    </div>,
    document.body,
  );
}
