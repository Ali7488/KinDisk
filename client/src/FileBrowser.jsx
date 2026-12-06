import { useRef, useState } from "react";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";
import NewFolderDialog from "./NewFolderDialog.jsx";

export default function FileBrowser({ items = [], onCreateFolder, onOpenLogin }) {
  const [path, setPath] = useState([]);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const newButton = useRef(null);
  const location = path.at(-1)?.id ?? null;
  const title = path.at(-1)?.name ?? "My files";
  const children = items.filter((item) => item.parent === location);
  const visibleItems = children.filter((item) =>
    item.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
  );

  function navigate(nextPath) {
    setPath(nextPath);
    setQuery("");
    setNotice("");
  }

  function closeDialog() {
    setCreating(false);
    newButton.current?.focus();
  }

  async function createFolder(name) {
    await onCreateFolder({ name, parentId: location });
    setQuery("");
    setNotice(`Created ${name}.`);
  }

  return (
    <div className="workspace">
      <a className="skip-link" href="#files">
        Skip to files
      </a>
      <aside className="rail" aria-label="Workspace">
        <Brand />
        <nav aria-label="Main navigation">
          <button className="nav-item" aria-current="page" onClick={() => navigate([])}>
            <Icon name="drive" />
            <span>My files</span>
          </button>
        </nav>
      </aside>
      <div className="workspace-body">
        <header className="topbar">
          <span>Files</span>
          <div className="topbar-actions">
            <a href="/login" onClick={onOpenLogin}>
              Sign in
            </a>
          </div>
        </header>
        <main id="files" className="file-area" tabIndex={-1}>
          <nav className="breadcrumbs" aria-label="Folder path">
            <ol>
              <li>
                {path.length ? (
                  <button onClick={() => navigate([])}>My files</button>
                ) : (
                  <span aria-current="location">My files</span>
                )}
              </li>
              {path.map((folder, index) => (
                <li key={folder.id}>
                  <span className="breadcrumb-separator" aria-hidden="true">
                    /
                  </span>
                  {index === path.length - 1 ? (
                    <span className="breadcrumb-name" aria-current="location">
                      {folder.name}
                    </span>
                  ) : (
                    <button onClick={() => navigate(path.slice(0, index + 1))}>
                      {folder.name}
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <div className="file-heading">
            <div className="file-title">
              <h1>{title}</h1>
              <p>{`${children.length} ${children.length === 1 ? "item" : "items"}`}</p>
            </div>
            {onCreateFolder && (
              <button ref={newButton} className="primary-button" onClick={() => setCreating(true)}>
                <Icon name="plus" />
                New folder
              </button>
            )}
          </div>
          <div className="file-toolbar">
            <span className="view-label">All items</span>
            <label className="search-field">
              <Icon name="search" />
              <span className="sr-only">Find in this folder</span>
              <input
                type="search"
                placeholder="Find in this folder"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </div>
          <table className="files-table" aria-label={`Contents of ${title}`}>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col" className="modified-column">
                  Modified
                </th>
                <th scope="col" className="type-column">
                  Type
                </th>
                <th scope="col" className="size-column">
                  Size
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.kind === "Folder" ? (
                      <button
                        className="folder-link"
                        onClick={() => navigate([...path, { id: item.id, name: item.name }])}
                      >
                        <Icon name="folder" />
                        <span>{item.name}</span>
                      </button>
                    ) : (
                      <span className={`file-name file-type-${item.kind.toLowerCase()}`}>
                        <Icon name="file" />
                        <span>{item.name}</span>
                      </span>
                    )}
                  </td>
                  <td className="modified-column">{item.modified}</td>
                  <td className="type-column">{item.kind}</td>
                  <td className="size-column">{item.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleItems.length === 0 && (
            <div className="empty-state">
              <h2>{query ? "No matching items" : "Nothing here yet"}</h2>
              <p>{query ? "Try a different name." : "Files and folders will appear here."}</p>
            </div>
          )}
          <p className="status-message sr-only" role="status">
            {notice}
          </p>
        </main>
      </div>
      {creating && <NewFolderDialog onCreate={createFolder} onClose={closeDialog} />}
    </div>
  );
}
