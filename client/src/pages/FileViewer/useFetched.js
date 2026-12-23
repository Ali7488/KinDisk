import { useEffect, useState } from "react";

// Fetches a URL once and reads it with `read`. The caller remounts for a different file.
export function useFetched(url, read) {
  const [result, setResult] = useState({ data: null, failed: false });
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await read(response);
        if (!controller.signal.aborted) setResult({ data, failed: false });
      } catch {
        if (!controller.signal.aborted) setResult({ data: null, failed: true });
      }
    }
    void load();
    return () => controller.abort();
  }, [url, read]);
  return result;
}
