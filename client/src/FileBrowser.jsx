import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import CreateItemDialog from "./CreateItemDialog.jsx";
import ContextMenu from "./components/ContextMenu.jsx";
import Spinner from "./components/Spinner.jsx";
import { usePreferences } from "./Preferences.jsx";
import { fileType, itemPath, rowActions, searchItems } from "./lib/files.js";
import { formatBytes, formatTimestamp } from "./lib/format.js";
const EMPTY = [];
export default function FileBrowser({
  items = EMPTY,
  title = "My files",
  folderId = null,
  search = "",
  onLocationChange,
  onCreateItem,
  loading = false,
  unavailable = false,
}) {
  const { preferences } = usePreferences();
  const [menu, setMenu] = useState(null),
    [creating, setCreating] = useState(null),
    [notice, setNotice] = useState(""),
    [dragging, setDragging] = useState(false),
    [selected, setSelected] = useState(new Set()),
    [now, setNow] = useState(Date.now);
  const area = useRef(null),
    searchInput = useRef(null),
    fileInput = useRef(null),
    folderInput = useRef(null),
    returnFocus = useRef(null),
    depth = useRef(0),
    previousFolder = useRef(folderId);
  const folder = items.find((item) => item.id === folderId && item.kind === "Folder");
  const missingFolder = Boolean(folderId) && !folder;
  const canCreate = Boolean(onCreateItem) && !missingFolder;
  const children = items.filter((item) => item.parent === (folderId ?? null));
  const visible = search.trim() ? searchItems(items, search) : children;
  // A refresh can remove a selected item, so count only the ones that still exist.
  const selectedCount = items.filter((item) => selected.has(item.id)).length;
  const byId = new Map(items.map((item) => [item.id, item]));
  const ancestors = [],
    seen = new Set();
  let cursor = folder;
  while (cursor && !seen.has(cursor.id)) {
    ancestors.unshift(cursor);
    seen.add(cursor.id);
    cursor = byId.get(cursor.parent);
  }
  useEffect(() => {
    if (items.length && preferences.timestamps === "relative") {
      const timer = setInterval(() => setNow(Date.now()), 60000);
      return () => clearInterval(timer);
    }
  }, [items.length, preferences.timestamps]);
  useEffect(() => {
    if (previousFolder.current !== folderId) {
      area.current?.querySelector("h1")?.focus();
      previousFolder.current = folderId;
    }
  }, [folderId]);
  useEffect(() => {
    function escape(event) {
      if (event.key === "Escape" && !event.defaultPrevented && !menu && !creating) {
        setSelected(new Set());
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [menu, creating]);
  const closeMenu = useCallback((restore = true) => {
    setMenu(null);
    if (restore) returnFocus.current?.focus();
  }, []);
  function openMenu(event, actions, label, keyboard = false) {
    event.preventDefault();
    event.stopPropagation();
    returnFocus.current = event.currentTarget;
    const rect = event.currentTarget.getBoundingClientRect();
    setMenu({
      x: keyboard ? rect.left + 12 : event.clientX,
      y: keyboard ? rect.top + 24 : event.clientY,
      actions,
      label,
    });
  }
  function go(folder) {
    setNotice("");
    onLocationChange?.({ folder, search: "" });
  }
  function toggle(id) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function acknowledge(files) {
    const count = files?.length ?? 0;
    if (count)
      setNotice(
        `${count} ${count === 1 ? "file selected" : "files selected"}. Nothing was uploaded.`,
      );
  }
  function chooseFolder() {
    if ("webkitdirectory" in document.createElement("input")) folderInput.current.click();
    else setNotice("Folder selection is unavailable in this browser.");
  }
  const backgroundActions = [
    { id: "upload-file", label: "Upload file", run: () => fileInput.current.click() },
    { id: "upload-folder", label: "Upload folder", run: chooseFolder },
    { id: "create-folder", label: "Create folder", run: () => setCreating("Folder") },
    { id: "create-file", label: "Create file", run: () => setCreating("File") },
  ];
  function actionsFor(item) {
    return rowActions(item, {
      openFolder: go,
      showLocation: go,
      toggleSelection: toggle,
      selected: selected.has(item.id),
      searching: Boolean(search.trim()),
    });
  }
  function background(event, keyboard = false) {
    if (!canCreate || event.target.closest("tr,button,input,a,select")) return;
    openMenu(event, backgroundActions, "File actions", keyboard);
  }
  async function create(name) {
    if (!onCreateItem) throw new Error("Creation unavailable");
    await onCreateItem({ name, parentId: folderId, kind: creating });
    setNotice(`Added ${name} locally. Not saved.`);
  }
  function closeDialog() {
    setCreating(null);
    returnFocus.current?.focus();
  }
  function isFileDrag(event) {
    return [...(event.dataTransfer?.types ?? [])].includes("Files");
  }
  // An empty list only means "nothing here" when the contents really loaded.
  const emptyMessage = unavailable
    ? ["Files unavailable", "Your files could not be loaded, so none are shown."]
    : search.trim()
      ? ["No matching items", "Try a different name."]
      : missingFolder
        ? ["Folder unavailable", "It may have been moved or removed."]
        : [
            "Nothing here yet",
            title === "Shared"
              ? "Shared items will appear here."
              : "Files and folders will appear here.",
          ];
  return (
    <section
      ref={area}
      className={`file-browser ${dragging ? "is-dragging" : ""}`}
      tabIndex={0}
      aria-label={`${title} file area`}
      onContextMenu={background}
      onKeyDown={(event) => {
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))
          background(event, true);
      }}
      onDragEnter={(event) => {
        if (canCreate && isFileDrag(event)) {
          event.preventDefault();
          depth.current++;
          setDragging(true);
        }
      }}
      onDragOver={(event) => {
        if (canCreate && isFileDrag(event)) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }
      }}
      onDragLeave={(event) => {
        if (isFileDrag(event)) {
          event.preventDefault();
          depth.current = Math.max(0, depth.current - 1);
          if (depth.current === 0) setDragging(false);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        depth.current = 0;
        setDragging(false);
        if (canCreate) acknowledge(event.dataTransfer.files);
      }}
    >
      <nav className="breadcrumbs" aria-label="Folder path">
        <ol>
          <li>
            {folderId ? (
              <button onClick={() => go(null)}>{title}</button>
            ) : (
              <span aria-current="location">{title}</span>
            )}
          </li>
          {ancestors.map((ancestor, index) => (
            <li key={ancestor.id}>
              <span aria-hidden="true">/</span>
              {index === ancestors.length - 1 ? (
                <span className="breadcrumb-name" aria-current="location">
                  {ancestor.name}
                </span>
              ) : (
                <button onClick={() => go(ancestor.id)}>{ancestor.name}</button>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div className="file-heading">
        <div className="file-title">
          <h1 tabIndex={-1}>
            {search.trim()
              ? "Search results"
              : (folder?.name ?? (missingFolder && !loading ? "Folder unavailable" : title))}
          </h1>
          <p>
            {loading || unavailable || missingFolder
              ? ""
              : `${visible.length} ${visible.length === 1 ? "item" : "items"}`}
          </p>
        </div>
        {canCreate && (
          <button
            className="primary-button"
            aria-haspopup="menu"
            onClick={(event) => openMenu(event, backgroundActions, "File actions", true)}
          >
            <Icon name="plus" />
            Add
          </button>
        )}
      </div>
      <div className="file-toolbar">
        <span className="view-label">{search.trim() ? "All loaded files" : "All items"}</span>
        <div className="search-controls">
          <label className="search-field">
            <Icon name="search" />
            <span className="sr-only">Search all files</span>
            <input
              ref={searchInput}
              type="search"
              placeholder="Search all files"
              value={search}
              onChange={(event) =>
                onLocationChange?.({ folder: folderId, search: event.target.value }, true)
              }
            />
          </label>
          {search && (
            <button
              className="icon-button"
              aria-label="Clear search"
              onClick={() => {
                onLocationChange?.({ folder: folderId, search: "" }, true);
                searchInput.current?.focus();
              }}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
      </div>
      <p className="intake-notice" role="status">
        {notice}
      </p>
      <Spinner loading={loading} label="Loading files" />
      {!loading && (
        <>
          <table className="files-table" aria-label={`Contents of ${title}`}>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col" className="size-column">
                  Size
                </th>
                <th scope="col" className="modified-column">
                  Uploaded
                </th>
                <th scope="col" className="actions-column">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => {
                const type = fileType(item),
                  actions = actionsFor(item);
                return (
                  <tr
                    key={item.id}
                    className={selected.has(item.id) ? "is-selected" : ""}
                    tabIndex={0}
                    onContextMenu={(event) => openMenu(event, actions, `Actions for ${item.name}`)}
                    onKeyDown={(event) => {
                      if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))
                        openMenu(event, actions, `Actions for ${item.name}`, true);
                    }}
                  >
                    <td>
                      <div className="name-cell">
                        <input
                          type="checkbox"
                          checked={selected.has(item.id)}
                          onChange={() => toggle(item.id)}
                          aria-label={`Select ${item.name}`}
                        />
                        <Icon
                          className={`file-glyph type-${type.toLowerCase()}`}
                          name={type.toLowerCase()}
                        />
                        <div className="name-detail">
                          {item.kind === "Folder" ? (
                            <button
                              className="folder-link"
                              title={item.name}
                              onClick={() => go(item.id)}
                            >
                              {item.name}
                            </button>
                          ) : (
                            <span className="file-name" title={item.name}>
                              {item.name}
                            </span>
                          )}
                          <span className="sr-only">{type}</span>
                          {search.trim() && (
                            <small className="item-path">{itemPath(item, items, title)}</small>
                          )}
                          {item.local && <small className="local-note">Not saved</small>}
                        </div>
                      </div>
                    </td>
                    <td className="size-column">
                      {item.kind === "Folder" ? "—" : formatBytes(item.sizeBytes)}
                    </td>
                    <td className="modified-column">
                      <time
                        dateTime={
                          Number.isFinite(new Date(item.createdAt).getTime())
                            ? new Date(item.createdAt).toISOString()
                            : undefined
                        }
                        title={formatTimestamp(item.createdAt, {
                          style: "exact",
                          clock: preferences.clock,
                        })}
                      >
                        {formatTimestamp(item.createdAt, {
                          style: preferences.timestamps,
                          clock: preferences.clock,
                          now,
                        })}
                      </time>
                    </td>
                    <td className="actions-column">
                      <button
                        className="icon-button"
                        aria-label={`Actions for ${item.name}`}
                        aria-haspopup="menu"
                        onClick={(event) =>
                          openMenu(event, actions, `Actions for ${item.name}`, true)
                        }
                      >
                        <Icon name="more" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {visible.length === 0 && (
            <div className="empty-state">
              <h2>{emptyMessage[0]}</h2>
              <p>{emptyMessage[1]}</p>
            </div>
          )}
        </>
      )}
      {dragging && (
        <div className="drop-affordance">
          Drop files to select<span>No upload will start.</span>
        </div>
      )}
      <input
        ref={fileInput}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose files"
        type="file"
        multiple
        onChange={(event) => {
          acknowledge(event.target.files);
          event.target.value = "";
        }}
      />
      <input
        ref={folderInput}
        className="sr-only"
        tabIndex={-1}
        aria-label="Choose folder"
        type="file"
        webkitdirectory=""
        multiple
        onChange={(event) => {
          acknowledge(event.target.files);
          event.target.value = "";
        }}
      />
      {menu && (
        <ContextMenu
          position={menu}
          actions={menu.actions}
          label={menu.label}
          onClose={closeMenu}
        />
      )}
      {creating && <CreateItemDialog kind={creating} onCreate={create} onClose={closeDialog} />}
      {selectedCount > 0 && (
        <div className="selection-tray" role="region" aria-label="Selection">
          <span>{selectedCount} selected</span>
          <button className="plain-button" onClick={() => setSelected(new Set())}>
            Clear selection
          </button>
        </div>
      )}
    </section>
  );
}
