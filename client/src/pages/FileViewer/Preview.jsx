import { useState } from "react";
import PdfPreview from "./PdfPreview.jsx";
import TextPreview from "./TextPreview.jsx";
import Unsupported from "./Unsupported.jsx";
import { fileUrl } from "../../utils/fileUrl.js";
import { previewKind } from "../../utils/preview.js";
import styles from "./FileViewer.module.css";

export default function Preview({ item, onBack }) {
  const [broken, setBroken] = useState(false);
  const url = fileUrl(item);
  const kind = previewKind(item.name);
  const unsupported = <Unsupported url={url} name={item.name} onBack={onBack} />;
  if (!url || !kind || broken) return unsupported;
  const fail = () => setBroken(true);
  if (kind === "image")
    return <img className={styles.media} src={url} alt={item.name} onError={fail} />;
  if (kind === "video")
    return <video className={styles.media} src={url} controls playsInline onError={fail} />;
  if (kind === "audio") return <audio src={url} controls onError={fail} />;
  if (kind === "pdf") return <PdfPreview url={url} name={item.name} fallback={unsupported} />;
  return <TextPreview url={url} name={item.name} fallback={unsupported} />;
}
