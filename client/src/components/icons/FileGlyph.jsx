import FolderGlyph from "./FolderGlyph.jsx";
import Icon from "./Icon.jsx";
import styles from "./FileGlyph.module.css";

export default function FileGlyph({ type, empty = false }) {
  const kind = type.toLowerCase();
  const className = `${styles.glyph} type-${kind} ${styles[`type-${kind}`] ?? ""}`;
  return kind === "folder" ? (
    <FolderGlyph className={className} empty={empty} />
  ) : (
    <Icon className={className} name={kind} />
  );
}
