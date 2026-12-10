import { useEffect, useState } from "react";
import App from "./App.jsx";
import { fetchContents } from "./lib/contents.js";

// Loads the signed-in user's contents and hands them to the presentational App.
export default function ContentsApp() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadContents() {
      setLoading(true);
      setError("");
      try {
        const loaded = await fetchContents(controller.signal);
        if (!controller.signal.aborted) setItems(loaded);
      } catch (caughtError) {
        if (controller.signal.aborted) return;
        setItems([]);
        setError(caughtError instanceof Error ? caughtError.message : "Unable to load contents.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadContents();
    return () => controller.abort();
  }, [refreshCount]);

  return (
    <App
      items={items}
      loading={loading}
      error={error}
      onRefresh={() => setRefreshCount((count) => count + 1)}
    />
  );
}
