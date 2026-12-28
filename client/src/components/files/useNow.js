import { useEffect, useState } from "react";

// The current time, refreshed every minute while something on screen depends on it.
export function useNow(active) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, [active]);
  return now;
}
