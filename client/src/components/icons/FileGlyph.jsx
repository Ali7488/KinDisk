import FolderGlyph from "./FolderGlyph.jsx";
import Icon from "./Icon.jsx";
import styles from "./FileGlyph.module.css";

export default function FileGlyph({ type, empty = false }) {
  const kind = type.toLowerCase();
  // The bare type class is a hook for tests; the colours come from the module.
  const className = `${styles.glyph} type-${kind} ${styles[`type-${kind}`] ?? ""}`;
  return kind === "folder" ? (
    <FolderGlyph className={className} empty={empty} />
  ) : (
    <Icon className={className} name={kind} />
  );
}
