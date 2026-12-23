import { useState } from "react";
import Icon from "../icons/Icon.jsx";
import { capacity, formatBytes } from "../../utils/format.js";
import styles from "./StorageMeter.module.css";
export default function StorageMeter({ used = null, total = null, breakdown = [], trash }) {
  const usage = capacity(used, total);
  const [expanded, setExpanded] = useState(false);
  const canExpand = usage.known && breakdown.length > 0;
  const open = canExpand && expanded;
  const rows = [
    ["Used", usage.used],
    ["Free", usage.free],
    ["Total", usage.total],
    ...(trash == null ? [] : [["Trash", trash]]),
  ];
  // Segments share the track with free space, and shrink to fit when over capacity.
  const scale = Math.max(usage.used, usage.total);
  return (
    <section className={`${styles.meter} ${open ? styles.expanded : ""}`} aria-label="Storage">
      <h2>Storage</h2>
      <div
        className={`${styles.track} ${usage.over ? styles.over : ""}`}
        {...(usage.known
          ? {
              role: "meter",
              "aria-label": "Storage used",
              "aria-valuemin": 0,
              "aria-valuemax": 100,
              "aria-valuenow": usage.percent,
              "aria-valuetext": `${formatBytes(used)} used of ${formatBytes(total)}${usage.over ? `, ${formatBytes(usage.over)} over capacity` : ""}`,
            }
          : {})}
      >
        {canExpand ? (
          breakdown.map(({ type, bytes }) => (
            <span
              key={type}
              className={styles[`segment-${type.toLowerCase()}`]}
              title={`${type}: ${formatBytes(bytes)}`}
              style={{ width: `${(bytes / scale) * 100}%` }}
            />
          ))
        ) : (
          <span style={{ width: `${usage.percent}%` }} />
        )}
      </div>
      <p>
        {!usage.known
          ? "Storage unavailable"
          : open
            ? `${formatBytes(usage.used)} of ${formatBytes(usage.total)} used`
            : `${formatBytes(usage.free)} remaining`}
      </p>
      <dl>
        {rows.map(([term, bytes]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{formatBytes(bytes)}</dd>
          </div>
        ))}
      </dl>
      {canExpand && (
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          onClick={() => setExpanded((value) => !value)}
        >
          {open ? "Hide breakdown" : "Show breakdown"}
          <Icon name="chevron" />
        </button>
      )}
      {open && (
        <ul className={styles.legend} aria-label="Storage by file type">
          {breakdown
            .filter((part) => part.bytes > 0)
            .map(({ type, bytes }) => (
              <li key={type}>
                <i className={styles[`segment-${type.toLowerCase()}`]} aria-hidden="true" />
                <span>{type}</span>
                <b>{formatBytes(bytes)}</b>
              </li>
            ))}
        </ul>
      )}
      {usage.over > 0 && <p>{formatBytes(usage.over)} over capacity</p>}
    </section>
  );
}
