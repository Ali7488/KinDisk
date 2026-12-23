export function formatBytes(value, locale = "en") {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return "—";
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const index =
    value === 0 ? 0 : Math.max(0, Math.min(Math.floor(Math.log10(value) / 3), units.length - 1));
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: index ? 1 : 0 }).format(value / 1000 ** index)} ${units[index]}`;
}

export function capacity(used, total) {
  const valid = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0;
  if (!valid(used) || !valid(total) || total === 0)
    return {
      known: false,
      used: valid(used) ? used : null,
      total: valid(total) && total > 0 ? total : null,
      free: null,
      percent: 0,
      over: 0,
    };
  return {
    known: true,
    used,
    total,
    free: Math.max(0, total - used),
    percent: Math.min(100, (used / total) * 100),
    over: Math.max(0, used - total),
  };
}

export function formatTimestamp(
  value,
  { style = "relative", clock = "24", now = Date.now(), locale = "en", timeZone } = {},
) {
  if (value == null || value === "") return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  if (style === "exact")
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
      hour12: clock === "12",
      timeZone,
    }).format(date);
  const seconds = Math.max(0, (now - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  for (const [unit, count] of [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ]) {
    if (seconds >= count)
      return new Intl.RelativeTimeFormat(locale, { numeric: "always" }).format(
        -Math.floor(seconds / count),
        unit,
      );
  }
}
