// Explicit component-test entry. Imported only by the private acceptance harness,
// never by main.jsx or the production route tree.
import { createRoot } from "react-dom/client";
import "../styles/tokens.css";
import "../styles/fonts.css";
import "../styles/global.css";
import "../styles/buttons.css";
import "../styles/table.css";
import App from "../app/App.jsx";
import StorageMeter from "../components/storage/StorageMeter.jsx";
const params = new URLSearchParams(window.location.search),
  kind = params.get("case");
const items = [
  { id: "a", name: "Projects", parent: null, kind: "Folder" },
  { id: "b", name: "Archive", parent: null, kind: "Folder" },
  {
    id: "1",
    name: "notes.md",
    parent: "a",
    kind: "File",
    sizeBytes: 2300,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "2",
    name: "notes.md",
    parent: "b",
    kind: "File",
    sizeBytes: 1200,
    createdAt: "2026-12-01T15:30:00Z",
  },
  {
    id: "3",
    name: "A".repeat(115) + ".pdf",
    parent: null,
    kind: "File",
    sizeBytes: 3000000,
    createdAt: "2026-12-01T15:30:00Z",
  },
  ...[
    ["photo.JPG", "Image"],
    ["song.flac", "Audio"],
    ["clip.mp4", "Video"],
    ["budget.xlsx", "Spreadsheet"],
    ["bundle.zip", "Archive"],
    ["index.js", "Code"],
    ["report.docx", "Document"],
    ["unknown.bin", "File"],
  ].map(([name, type], index) => ({
    id: `type-${index}`,
    name,
    parent: null,
    kind: type,
    sizeBytes: 1000,
    createdAt: "2026-12-01T15:30:00Z",
  })),
];
window.history.replaceState(null, "", params.get("path") ?? "/");
const banner = (
  <div
    style={{
      padding: "10px 20px",
      borderBottom: "1px solid var(--color-border)",
      background: "var(--color-surface)",
      color: "var(--color-text)",
    }}
  >
    Component test fixtures — not user data
  </div>
);
createRoot(document.getElementById("root")).render(
  <>
    {banner}
    {kind === "capacity" ? (
      <div style={{ maxWidth: 500, padding: 24 }}>
        {[
          [20e9, 100e9],
          [99e9, 100e9],
          [100e9, 100e9],
          [130e9, 100e9],
          [null, null],
          [1, 0],
        ].map(([used, total], index) => (
          <StorageMeter key={index} used={used} total={total} />
        ))}
      </div>
    ) : (
      <App
        items={kind === "files" ? items : []}
        storage={kind === "files" ? { used: 20e9, total: 100e9 } : undefined}
        loading={kind === "loading"}
        transfers={
          kind === "transfers"
            ? [
                {
                  id: "1",
                  name: "report.pdf",
                  direction: "upload",
                  completedBytes: 40e6,
                  totalBytes: 100e6,
                  status: "In progress",
                },
                {
                  id: "2",
                  name: "archive.zip",
                  direction: "download",
                  completedBytes: null,
                  totalBytes: null,
                  status: "Waiting",
                },
              ]
            : []
        }
        authState={
          kind === "signed-in" ? "signed-in" : kind === "signed-out" ? "signed-out" : "pending"
        }
      />
    )}
  </>,
);
