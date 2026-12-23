import FileBrowser from "../../components/files/FileBrowser.jsx";
import styles from "./MyFilesPage.module.css";

export default function MyFilesPage({ items, loading, error, ...browser }) {
  return (
    <>
      {error && (
        <p className={`field-error ${styles.loadError}`} role="alert">
          Could not load your files: {error}
        </p>
      )}
      <FileBrowser
        {...browser}
        items={items}
        title="My Files"
        loading={loading}
        unavailable={Boolean(error)}
      />
    </>
  );
}
