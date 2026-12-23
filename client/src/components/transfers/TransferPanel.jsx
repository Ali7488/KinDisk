import { useState } from "react";
import { formatBytes } from "../../utils/format.js";
import styles from "./TransferPanel.module.css";
export default function TransferPanel({ jobs = [] }) {
  // On phones the open list would cover most of the files, so it starts closed there.
  const [expanded, setExpanded] = useState(
    () => !window.matchMedia?.("(max-width: 640px)").matches,
  );
  if (!jobs.length) return null;
  return (
    <aside className={styles.panel} aria-label="Transfers">
      <button
        className={styles.heading}
        aria-expanded={expanded}
        aria-controls="transfer-list"
        onClick={() => setExpanded((value) => !value)}
      >
        Transfers ({jobs.length}) <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      {expanded && (
        <ul id="transfer-list">
          {jobs.map((job) => {
            const known =
              Number.isFinite(job.totalBytes) &&
              job.totalBytes > 0 &&
              Number.isFinite(job.completedBytes) &&
              job.completedBytes >= 0;
            const percent = known
              ? Math.min(100, (job.completedBytes / job.totalBytes) * 100)
              : null;
            return (
              <li key={job.id}>
                <div className={styles.name}>
                  {job.direction === "download" ? "Download" : "Upload"}: {job.name}
                </div>
                <div
                  className={styles.track}
                  role="progressbar"
                  aria-label={job.name}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent ?? undefined}
                  aria-valuetext={known ? `${Math.floor(percent)}%` : "Progress unavailable"}
                >
                  <span style={{ width: `${percent ?? 0}%` }} />
                </div>
                <small>
                  {known
                    ? `${formatBytes(job.completedBytes)} / ${formatBytes(job.totalBytes)}`
                    : "Progress unavailable"}
                  {job.status ? ` · ${job.status}` : ""}
                </small>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
