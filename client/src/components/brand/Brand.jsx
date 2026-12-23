import styles from "./Brand.module.css";

const LEFT_STROKE = "M32 2H11A9 9 0 0 0 2 11V35A9 9 0 0 0 11 44H47";
const RIGHT_STROKE = "M32 2H53A9 9 0 0 1 62 11V35A9 9 0 0 1 53 44H47";

function Mark() {
  return (
    <svg className={styles.mark} viewBox="0 0 64 46" aria-hidden="true">
      <path className={styles.box} pathLength="1" d={LEFT_STROKE} />
      <path className={styles.box} pathLength="1" d={RIGHT_STROKE} />
      <path
        className={styles.letters}
        d="M14 12V30M25 12L15 22M19 19L26 30M33 12V30H38C45 30 49 26 49 21S45 12 38 12Z"
      />
      <circle className={`${styles.light} ${styles.lightLeft}`} r="3" />
      <circle className={`${styles.light} ${styles.lightRight}`} r="3" />
    </svg>
  );
}
function Capital({ children }) {
  return (
    <span className={styles.capital}>
      {children}
      <span className={styles.dot} />
    </span>
  );
}
function Tail({ children }) {
  return (
    <span className={styles.tail}>
      <span>{children}</span>
    </span>
  );
}
export default function Brand({ compact = false }) {
  return (
    <span className={`${styles.brand} ${compact ? styles.compact : ""}`} aria-label="KinDisk">
      <span className={styles.word} aria-hidden="true">
        <Capital>K</Capital>
        <Tail>ın</Tail>
        <Capital>D</Capital>
        <Tail>ısk</Tail>
      </span>
      <Mark />
    </span>
  );
}
