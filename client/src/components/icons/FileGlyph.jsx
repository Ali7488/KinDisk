import Icon from "./Icon.jsx";

export default function FileGlyph({ type }) {
  const kind = type.toLowerCase();
  return <Icon className={`file-glyph type-${kind}`} name={kind} />;
}
