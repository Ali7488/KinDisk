import styles from "./FileViewer.module.css";

// `url` is missing until there is somewhere to download from; the button then stays disabled.
export default function Unsupported({ url, name, onBack }) {
  return (
    <div className={styles.unsupported}>
      <p className={styles.message}>
        This file type is not supported by the viewer, download it to view the file
      </p>
      <div className={styles.actions}>
        {url ? (
          <a className={`primary-button ${styles.download}`} href={url} download={name}>
            Download
          </a>
        ) : (
          <button type="button" className={`primary-button ${styles.download}`} disabled>
            Download
          </button>
        )}
        <button type="button" className="secondary-button" onClick={onBack}>
          Back
        </button>
      </div>
    </div>
  );
}
