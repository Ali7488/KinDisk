import styles from "./Spinner.module.css";

export default function Spinner({ loading = false, label = "Loading" }) {
  return loading ? (
    <span className={styles.status} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      {label}
    </span>
  ) : null;
}
