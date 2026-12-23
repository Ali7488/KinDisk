import Spinner from "../../components/feedback/Spinner.jsx";
import Unsupported from "./Unsupported.jsx";
import { useFetched } from "./useFetched.js";
import styles from "./FileViewer.module.css";

// Enough to read a file; more would stall the page.
const LIMIT = 500_000;
const readText = (response) => response.text();

export default function TextPreview({ url, name }) {
  const { data, failed } = useFetched(url, readText);
  if (failed) return <Unsupported />;
  if (data === null) return <Spinner loading />;
  return (
    // A text child is never parsed as markup.
    <pre className={styles.text} tabIndex={0} aria-label={name}>
      {data.slice(0, LIMIT)}
      {data.length > LIMIT && "\n… The rest of this file is not shown."}
    </pre>
  );
}
