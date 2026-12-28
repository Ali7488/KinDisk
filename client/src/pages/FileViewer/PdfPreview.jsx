import { useEffect, useState } from "react";
import Spinner from "../../components/feedback/Spinner.jsx";
import { useFetched } from "./useFetched.js";
import { readPdf } from "./utils.js";
import styles from "./FileViewer.module.css";

function Frame({ blob, name }) {
  const [source, setSource] = useState(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL lives as long as this effect
    setSource(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return source && <iframe className={styles.frame} src={source} title={name} />;
}

export default function PdfPreview({ url, name, fallback }) {
  const { data, failed } = useFetched(url, readPdf);
  if (failed || navigator.pdfViewerEnabled === false) return fallback;
  return data ? <Frame blob={data} name={name} /> : <Spinner loading />;
}
