import { capacity, formatBytes } from "../lib/format.js";
export default function StorageMeter({ used = null, total = null }) {
  const usage = capacity(used, total);
  return (
    <section className="storage-meter" aria-label="Storage">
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
        <span style={{ width: `${usage.percent}%` }} />
      </div>
      <p>{usage.known ? `${formatBytes(usage.free)} remaining` : "Storage unavailable"}</p>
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
      </dl>
      {usage.over > 0 && <p>{formatBytes(usage.over)} over capacity</p>}
    </section>
  );
}
