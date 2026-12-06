import { useEffect, useRef, useState } from "react";
import "./App.css";
import MockLogin from "./MockLogin.jsx";

const SAMPLE_ITEMS = [
  {
    id: "sample-projects",
    name: "Projects",
    parent: null,
    kind: "Folder",
    modified: "Dec 4, 2026",
    size: "—",
  },
  {
    id: "sample-notes",
    name: "Notes",
    parent: null,
    kind: "Folder",
    modified: "Dec 2, 2026",
    size: "—",
  },
  {
    id: "sample-pdf",
    name: "Getting started.pdf",
    parent: null,
    kind: "PDF",
    modified: "Dec 3, 2026",
    size: "248 KB",
  },
  {
    id: "sample-image",
    name: "Workspace.png",
    parent: null,
    kind: "Image",
    modified: "Dec 1, 2026",
    size: "1.2 MB",
  },
  {
    id: "sample-text",
    name: "Project notes.txt",
    parent: "sample-projects",
    kind: "Text",
    modified: "Dec 4, 2026",
    size: "2 KB",
  },
];

function Icon({ name, ...props }) {
  const paths = {
    drive: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M3 14h18M16 17h2" />
      </>
    ),
    folder: <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z" />,
    file: (
      <>
        <path d="M6 3h8l4 4v14H6Z" />
        <path d="M14 3v5h4M9 13h6M9 17h4" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 4 4" />
      </>
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

function NewFolderDialog({ onCreate, onClose }) {
  const dialog = useRef(null);
  const nameInput = useRef(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    dialog.current.showModal();
    nameInput.current.focus();
  }, []);

  function close() {
    dialog.current.close();
    onClose();
  }

  function submit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Enter a folder name.");
      return;
    }
    onCreate(name.trim());
    close();
  }

  return (
    <dialog
      ref={dialog}
      className="folder-dialog"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <form onSubmit={submit}>
        <div className="dialog-heading">
          <h2 id="dialog-title">New folder</h2>
          <button type="button" className="icon-button" aria-label="Close dialog" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <label htmlFor="folder-name">Folder name</label>
        <input
          id="folder-name"
          ref={nameInput}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          maxLength={120}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "folder-error" : undefined}
        />
        {error && (
          <p id="folder-error" className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="plain-button" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="primary-button">
            Create folder
          </button>
        </div>
      </form>
    </dialog>
  );
}

function Workspace({ sample, onToggleSample, onOpenLogin }) {
  const [items, setItems] = useState(sample ? SAMPLE_ITEMS : []);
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

  function createFolder(name) {
    // UI-only identity. Nothing is sent to a server or persisted.
    setItems((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        name,
        parent: location,
        kind: "Folder",
        modified: "This session",
        size: "—",
      },
    ]);
    setQuery("");
    setNotice(`Created ${name}.`);
  }

  return (
    <div className="workspace">
      <a className="skip-link" href="#files">
        Skip to files
      </a>
      <aside className="rail" aria-label="Workspace">
        <div className="brand">
          KinDisk
          <span className="brand-dot" aria-hidden="true">
            .
          </span>
        </div>
        <nav aria-label="Main navigation">
          <button className="nav-item" aria-current="page" onClick={() => navigate([])}>
            <Icon name="drive" />
            <span>My files</span>
          </button>
        </nav>
        <div className="rail-footer">
          <span className="mock-label">Frontend mock</span>
          <p>
            Changes stay in this view.
            <br />
            Refresh or switch views to reset.
          </p>
          <button className="sample-toggle" onClick={onToggleSample}>
            {sample ? "Leave sample layout" : "Show sample layout"}
          </button>
        </div>
      </aside>
      <div className="workspace-body">
        <header className="topbar">
          <span>{sample ? "Sample layout · fictional items" : "Local preview"}</span>
          <div className="topbar-actions">
            <span className="session-label">Session only</span>
            <a href="/login" onClick={onOpenLogin}>
              Mock sign-in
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
            <button ref={newButton} className="primary-button" onClick={() => setCreating(true)}>
              <Icon name="plus" />
              New folder
            </button>
          </div>
          <div className="file-toolbar">
            <span className="view-label">{sample ? "Sample contents" : "All items"}</span>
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
              <p>{query ? "Try a different name." : "Create a folder to get started."}</p>
            </div>
          )}
          <p className="status-message sr-only" role="status">
            {notice}
          </p>
          {sample && (
            <p className="sample-note">
              Fictional names and metadata only. Sample files have no contents. Switching views
              resets changes.
            </p>
          )}
        </main>
      </div>
      {creating && <NewFolderDialog onCreate={createFolder} onClose={closeDialog} />}
    </div>
  );
}

export default function App() {
  const [sample, setSample] = useState(false);
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const hasNavigated = useRef(false);

  useEffect(() => {
    function onPopState() {
      hasNavigated.current = true;
      setSample(false);
      setPathname(window.location.pathname);
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title = pathname === "/login" ? "Sign in · KinDisk mock" : "KinDisk mock";
    if (hasNavigated.current) {
      document.getElementById(pathname === "/login" ? "login" : "files")?.focus();
    }
  }, [pathname]);

  function goTo(path) {
    hasNavigated.current = true;
    window.history.pushState(null, "", path);
    setSample(false);
    setPathname(path);
  }

  function followLink(event, path) {
    // Preserve ordinary link behavior for opening a separate tab or window.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    goTo(path);
  }

  if (pathname === "/login") {
    return (
      <MockLogin onContinue={() => goTo("/")} onBrowseFiles={(event) => followLink(event, "/")} />
    );
  }

  return (
    <Workspace
      key={String(sample)}
      sample={sample}
      onToggleSample={() => setSample((current) => !current)}
      onOpenLogin={(event) => followLink(event, "/login")}
    />
  );
}
