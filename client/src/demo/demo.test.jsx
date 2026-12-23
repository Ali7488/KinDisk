import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import DemoApp from "./DemoApp.jsx";
import { createDemoData } from "./data.js";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  window.scrollTo = vi.fn();
  vi.stubGlobal("fetch", vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("demo items have unique ids, real parents and valid dates", () => {
  const { items, sharedItems, storage, trash } = createDemoData();
  const all = [...items, ...sharedItems];
  expect(items.length).toBeGreaterThan(200);
  expect(new Set(all.map((item) => item.id)).size).toBe(all.length);
  for (const list of [items, sharedItems]) {
    const folders = new Set(list.filter((item) => item.kind === "Folder").map((item) => item.id));
    expect(list.every((item) => item.parent === null || folders.has(item.parent))).toBe(true);
  }
  const files = all.filter((item) => item.kind === "File");
  expect(files.every((item) => new Date(item.createdAt) <= new Date())).toBe(true);
  expect(storage.used).toBeLessThan(storage.total);
  expect(storage.total).toBe(15e9);
  const trashed = trash.reduce((sum, item) => sum + item.sizeBytes, 0);
  expect(storage.breakdown.reduce((sum, part) => sum + part.bytes, 0) + trashed).toBe(storage.used);
});

test("the demo is labelled on every page and never calls the API", () => {
  render(<DemoApp />);
  for (const page of ["Shared", "Settings", "Admin Settings", "My Files"]) {
    fireEvent.click(screen.getByRole("link", { name: page }));
    expect(screen.getByRole("note")).toHaveTextContent("Demo data.");
  }
  fireEvent.click(screen.getByRole("button", { name: "Photos" }));
  expect(screen.getByRole("button", { name: "2026 Prairie road trip" })).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});
