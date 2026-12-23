import { useState } from "react";

// Items created during this visit. They exist only in the browser.
export function useLocalItems() {
  const [localItems, setLocalItems] = useState([]);
  async function createItem({ name, parentId, kind }) {
    setLocalItems((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        name,
        parent: parentId,
        kind,
        createdAt: new Date().toISOString(),
        sizeBytes: null,
        local: true,
      },
    ]);
  }
  return [localItems, createItem];
}
