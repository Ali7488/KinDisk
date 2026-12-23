import FolderGlyph from "./FolderGlyph.jsx";
import Icon from "./Icon.jsx";

export default function FileGlyph({ type, empty = false }) {
  const kind = type.toLowerCase();
  const className = `file-glyph type-${kind}`;
  return kind === "folder" ? (
    <FolderGlyph className={className} empty={empty} />
  ) : (
    <Icon className={className} name={kind} />
  );
}
