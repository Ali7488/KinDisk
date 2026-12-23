import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ContentsApp from "./ContentsApp.jsx";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  window.scrollTo = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("shows contents from the API at the root folder", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({
        folders: [
          {
            folder_id: "f1",
            folder_name: "Projects",
            parent_folder_id: null,
            folders: [],
            files: [],
          },
        ],
        files: [{ file_id: "x1", file_name: "notes.md", files_parent: null, storage_used: "2000" }],
      }),
    })),
  );
  render(<ContentsApp authState="signed-in" />);
  expect(await screen.findByText("Projects")).toBeInTheDocument();
  expect(screen.getByText("notes.md")).toBeInTheDocument();
  expect(screen.getByText("2 KB")).toBeInTheDocument();
});

test("shows the error when the load fails", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: false, status: 503 })),
  );
  render(<ContentsApp authState="signed-in" />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Could not load your files: Request failed (HTTP 503).",
  );
  expect(screen.queryByRole("button", { name: "Refresh" })).not.toBeInTheDocument();
});
