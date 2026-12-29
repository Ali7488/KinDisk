import { vi } from "vitest";

const json = (status, body) => new Response(JSON.stringify(body), { status });

// Stands in for the API with the server's paths, field names and errors. `reject` maps
// "METHOD /path" to an error message. `changes` lists what was sent, without the GETs.
export function fakeServer({ folders = [], files = [], reject = {}, storage } = {}) {
  const rows = [
    ...folders.map(([id, name, parent = null, trashed_at = null]) => ({
      id,
      name,
      parent,
      trashed_at,
      kind: "folders",
    })),
    ...files.map(([id, name, parent = null, trashed_at = null]) => ({
      id,
      name,
      parent,
      trashed_at,
      kind: "files",
    })),
  ];
  const toRow = ({ id, name, parent, trashed_at, kind }) =>
    kind === "folders"
      ? { folder_id: id, folder_name: name, parent_folder_id: parent, trashed_at }
      : { file_id: id, file_name: name, files_parent: parent, trashed_at, storage_used: "10" };
  const pick = (kind, test) => rows.filter((row) => row.kind === kind && test(row));
  const tree = (parent) => ({
    folders: pick("folders", (row) => !row.trashed_at && row.parent === parent).map((row) => ({
      ...toRow(row),
      ...tree(row.id),
    })),
    files: pick("files", (row) => !row.trashed_at && row.parent === parent).map(toRow),
  });
  const server = { rows, reject, changes: [], requests: [] };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url, { method = "GET", body } = {}) => {
      const path = url.replace("/api/user", "");
      const sent = body && JSON.parse(body);
      server.requests.push(`${method} ${path}`);
      if (method !== "GET") server.changes.push([`${method} ${path}`, sent]);
      const refused = server.reject[`${method} ${path}`];
      if (refused) return json(500, { status: 500, error: refused });
      if (path === "/contents") return json(200, tree(null));
      if (path === "/trash")
        return json(200, {
          folders: pick("folders", (row) => row.trashed_at).map(toRow),
          files: pick("files", (row) => row.trashed_at).map(toRow),
        });
      if (path === "/me") return json(200, { user_id: "u1", username: "Mohannad" });
      if (path === "/storage")
        return storage ? json(200, storage) : json(500, { status: 500, error: "No storage" });
      const [, kind, id, action] = path.split("/");
      if (!id) {
        const row = {
          id: `new-${rows.length}`,
          name: sent.folder_name,
          parent: sent.parent_folder_id,
          trashed_at: null,
          kind,
        };
        rows.push(row);
        return json(201, toRow(row));
      }
      const row = rows.find((other) => other.kind === kind && other.id === id);
      if (!row) return json(404, { status: 404, error: "Not found" });
      if (action === "trash") row.trashed_at = new Date().toISOString();
      else if (action === "restore") {
        const folder = (id) => rows.find((other) => other.kind === "folders" && other.id === id);
        const target = sent?.destination_folder_id;
        if (target === undefined) {
          for (let above = folder(row.parent); above; above = folder(above.parent))
            if (above.trashed_at) return json(409, { status: 409, error: "Choose a destination" });
        } else if (target && (!folder(target) || folder(target).trashed_at))
          return json(404, { status: 404, error: "Destination folder not found" });
        else if (target !== undefined) row.parent = target;
        row.trashed_at = null;
      } else if (action === "folder") row.parent = sent.folder_id;
      else if (action === "parent") row.parent = sent.parent_folder_id;
      else row.name = sent.folder_name ?? sent.file_name;
      return json(200, toRow(row));
    }),
  );
  return server;
}
