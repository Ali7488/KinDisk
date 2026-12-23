import Spinner from "../../components/feedback/Spinner.jsx";
import { useFetched } from "./useFetched.js";
import styles from "./FileViewer.module.css";

const LIMIT = 500_000;
const readText = (response) => response.text();

export default function TextPreview({ url, name, fallback }) {
  const { data, failed } = useFetched(url, readText);
  if (failed) return fallback;
  if (data === null) return <Spinner loading />;
  return (
    <pre className={styles.text} tabIndex={0} aria-label={name}>
      {data.slice(0, LIMIT)}
      {data.length > LIMIT && "\n… The rest of this file is not shown."}
    </pre>
  );
}
