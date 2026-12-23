import { useEffect, useState } from "react";
import Spinner from "../../components/feedback/Spinner.jsx";
import Unsupported from "./Unsupported.jsx";
import { useFetched } from "./useFetched.js";
import styles from "./FileViewer.module.css";

// Only bytes that start like a PDF are framed, and only as application/pdf, so a server that
// answers with HTML can never have it rendered.
async function readPdf(response) {
  const bytes = await response.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error("Not a PDF");
  return new Blob([bytes], { type: "application/pdf" });
}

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

export default function PdfPreview({ url, name }) {
  const { data, failed } = useFetched(url, readPdf);
  // Phones mostly have no built-in PDF viewer to put in the frame.
  if (failed || navigator.pdfViewerEnabled === false) return <Unsupported />;
  return data ? <Frame blob={data} name={name} /> : <Spinner loading />;
}
