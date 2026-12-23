import { useId } from "react";
import styles from "./Help.module.css";

export default function Help({ topic, children }) {
  const id = useId();
  return (
    <span className={styles.help}>
      <button
        type="button"
        className={styles.button}
        aria-label={`About ${topic}`}
        aria-describedby={id}
        onClick={(event) => event.currentTarget.focus()}
        onKeyDown={(event) => {
          if (event.key === "Escape") event.currentTarget.blur();
        }}
      >
        ?
      </button>
      <span className={styles.tip} role="tooltip" id={id}>
        {children}
      </span>
    </span>
  );
}
