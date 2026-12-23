import { useId } from "react";

// A circled question mark whose explanation shows on hover or keyboard focus.
export default function Help({ topic, children }) {
  const id = useId();
  return (
    <span className="help">
      <button
        type="button"
        className="help-button"
        aria-label={`About ${topic}`}
        aria-describedby={id}
        // Safari does not focus a button on click, and focus is what shows the tip on touch.
        onClick={(event) => event.currentTarget.focus()}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.blur();
        }}
      >
        ?
      </button>
      <span className="help-tip" role="tooltip" id={id}>
        {children}
      </span>
    </span>
  );
}
