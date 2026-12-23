import { useState } from "react";
import Icon from "../Icon.jsx";
import { capacity, formatBytes } from "../lib/format.js";
export default function StorageMeter({ used = null, total = null, breakdown = [], trash }) {
  const usage = capacity(used, total);
  const [expanded, setExpanded] = useState(false);
  const canExpand = usage.known && breakdown.length > 0;
  const open = canExpand && expanded;
  // Segments share the track with free space, and shrink to fit when over capacity.
  const scale = Math.max(usage.used, usage.total);
  return (
    <section className={`storage-meter ${open ? "is-expanded" : ""}`} aria-label="Storage">
      <h2>Storage</h2>
      <div
        className={`capacity-track ${usage.over ? "over-capacity" : ""}`}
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
              className={`segment-${type.toLowerCase()}`}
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
        <div>
          <dt>Used</dt>
          <dd>{formatBytes(usage.used)}</dd>
        </div>
        <div>
          <dt>Free</dt>
          <dd>{formatBytes(usage.free)}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatBytes(usage.total)}</dd>
        </div>
        {trash != null && (
          <div>
            <dt>Trash</dt>
            <dd>{formatBytes(trash)}</dd>
          </div>
        )}
      </dl>
      {canExpand && (
        <button
          type="button"
          className="storage-toggle"
          aria-expanded={open}
          onClick={() => setExpanded((value) => !value)}
        >
          {open ? "Hide breakdown" : "Show breakdown"}
          <Icon name="chevron" />
        </button>
      )}
      {open && (
        <ul className="storage-legend" aria-label="Storage by file type">
          {breakdown
            .filter((part) => part.bytes > 0)
            .map(({ type, bytes }) => (
              <li key={type}>
                <i className={`segment-${type.toLowerCase()}`} aria-hidden="true" />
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
