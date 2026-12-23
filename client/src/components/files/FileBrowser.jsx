import { useCallback, useEffect, useRef, useState } from "react";
import Breadcrumbs from "./Breadcrumbs.jsx";
import CreateItemDialog from "./CreateItemDialog.jsx";
import FileRow from "./FileRow.jsx";
import FileTable from "./FileTable.jsx";
import FileToolbar from "./FileToolbar.jsx";
import SelectionTray from "./SelectionTray.jsx";
import UploadInputs from "./UploadInputs.jsx";
import { useFileDrop } from "./useFileDrop.js";
import { useSelection } from "./useSelection.js";
import ConfirmDialog from "../dialogs/ConfirmDialog.jsx";
import Spinner from "../feedback/Spinner.jsx";
import ContextMenu from "../menus/ContextMenu.jsx";
import { useUserPreferences } from "../../context/UserPreferences.jsx";
import {
  ancestorsOf,
  itemPath,
  rowActions,
  searchItems,
  sortItems,
  filledFolders,
} from "../../utils/files.js";
import styles from "./FileBrowser.module.css";

const EMPTY = [];
export default function FileBrowser({
  items = EMPTY,
  title = "My Files",
  folderId = null,
  search = "",
  searchPool = items,
  onLocationChange,
  onOpenFile,
  onCreateItem,
  onTrash,
  loading = false,
  unavailable = false,
}) {
  const { preferences } = useUserPreferences();
  const [menu, setMenu] = useState(null),
    [creating, setCreating] = useState(null),
    [deleting, setDeleting] = useState(null),
    [notice, setNotice] = useState(""),
    [sort, setSort] = useState(null),
    [now, setNow] = useState(Date.now);
  const area = useRef(null),
    fileInput = useRef(null),
    folderInput = useRef(null),
    returnFocus = useRef(null),
    previousFolder = useRef(folderId);
  const selection = useSelection(Boolean(menu || creating || deleting));
  const { selected, selecting, toggle, clear } = selection;
  const folder = items.find((item) => item.id === folderId && item.kind === "Folder");
  const missingFolder = Boolean(folderId) && !folder;
  const canCreate = Boolean(onCreateItem) && !missingFolder;
  const children = items.filter((item) => item.parent === (folderId ?? null));
  const visible = sortItems(search.trim() ? searchItems(searchPool, search) : children, sort);
  // Looked up in the loaded items, so anything a reload removed stops counting.
  const pickable = searchPool.filter((item) => selected.has(item.id));
  const filled = filledFolders(searchPool);
  const ancestors = folder ? [...ancestorsOf(folder, items), folder] : [];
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
      pointer: event.detail > 0 || event.button === 2,
    });
  }
  function go(folder) {
    setNotice("");
    if (!selecting) selection.reset();
    onLocationChange?.({ folder, search: "" });
  }
  const isTouch = () => window.matchMedia?.("(hover: none)").matches;
  function open(item) {
    if (item.kind === "Folder") go(item.id);
    else
      onOpenFile?.(
        item.id,
        visible.filter((other) => other.kind !== "Folder").map((other) => other.id),
      );
  }
  // Click selects, ctrl or cmd adds to the selection, Select mode toggles. A tap opens, since
  // double tap is unreliable on touch screens.
  function press(event, item) {
    if (event.target.closest("input,.actions-column")) return;
    if (selecting || event.ctrlKey || event.metaKey) toggle(item.id);
    else if (isTouch()) open(item);
    else selection.only(item.id);
  }
  function doublePress(event, item) {
    if (selecting || isTouch() || event.target.closest("input,.actions-column")) return;
    open(item);
  }
  // Keyboard activation of a name opens it. Mouse and touch are left to the row.
  function pressName(event, item) {
    if (selecting || event.detail > 0) return;
    event.stopPropagation();
    open(item);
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
  // Only your own items can be deleted; search results may include shared ones.
  const canTrash = (item) => Boolean(onTrash) && item.root !== "Shared";
  // "report.pdf", or "3 items".
  const describe = (ids) =>
    ids.length === 1
      ? (searchPool.find((item) => item.id === ids[0])?.name ?? "this item")
      : `${ids.length} items`;
  function moveToTrash(ids) {
    const what = describe(ids);
    onTrash(ids);
    clear();
    setNotice(`Moved ${what} to Trash. Not saved.`);
  }
  function openRowMenu(event, item, keyboard = false) {
    openMenu(event, actionsFor(item), `Actions for ${item.name}`, keyboard);
  }
  function actionsFor(item) {
    return rowActions(item, {
      openFolder: go,
      showLocation: go,
      toggleSelection: toggle,
      moveToTrash: canTrash(item) ? setDeleting : undefined,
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
  const drop = useFileDrop(canCreate, acknowledge);
  // An empty list only means "nothing here" when the contents really loaded.
  const emptyMessage = unavailable
    ? "Files unavailable"
    : search.trim()
      ? "No matching items"
      : missingFolder
        ? "Folder unavailable"
        : "Nothing here yet";
  return (
    <section
      ref={area}
      className={`file-browser ${drop.dragging ? "is-dragging" : ""} ${selecting ? "is-selecting" : ""}`}
      tabIndex={0}
      aria-label={`${title} file area`}
      onContextMenu={background}
      onKeyDown={(event) => {
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))
          background(event, true);
      }}
      {...drop.handlers}
    >
      {folderId && <Breadcrumbs title={title} ancestors={ancestors} onOpen={go} />}
      <div className={styles.heading}>
        <div className={styles.title}>
          <h1 tabIndex={-1}>
            {search.trim()
              ? "Search results"
              : (folder?.name ?? (missingFolder && !loading ? "Folder unavailable" : title))}
          </h1>
        </div>
      </div>
      <FileToolbar
        count={loading || unavailable || missingFolder ? null : visible.length}
        showSelect={visible.length > 0}
        selecting={selecting}
        onSelect={() => (selecting ? clear() : selection.start())}
        onAdd={
          canCreate
            ? (event) => openMenu(event, backgroundActions, "File actions", true)
            : undefined
        }
      />
      <p className={styles.notice} role="status">
        {notice}
      </p>
      <Spinner loading={loading} label="Loading files" />
      {!loading && (
        <>
          <FileTable
            label={`Contents of ${title}`}
            sort={sort}
            onSort={setSort}
            bodyKey={folderId ?? "root"}
          >
            {visible.map((item) => (
              <FileRow
                key={item.id}
                item={item}
                empty={!filled.has(item.id)}
                selected={selected.has(item.id)}
                path={search.trim() ? itemPath(item, searchPool, item.root ?? title) : null}
                now={now}
                onPress={press}
                onPressName={pressName}
                onOpen={open}
                onDoubleClick={doublePress}
                onToggle={toggle}
                onMenu={openRowMenu}
                onDelete={
                  canTrash(item)
                    ? () => setDeleting(selected.has(item.id) ? [...selected] : [item.id])
                    : undefined
                }
              />
            ))}
          </FileTable>
          {visible.length === 0 && (
            <div className="empty-state">
              <h2>{emptyMessage}</h2>
            </div>
          )}
        </>
      )}
      {drop.dragging && (
        <div className={styles.drop}>
          {/* The dashed edge is drawn here so that the dashes can travel around it. */}
          <svg className="drop-ring" aria-hidden="true">
            <rect />
          </svg>
          Drop files to select
        </div>
      )}
      <UploadInputs fileInput={fileInput} folderInput={folderInput} onFiles={acknowledge} />
      {menu && (
        <ContextMenu
          position={menu}
          actions={menu.actions}
          label={menu.label}
          onClose={closeMenu}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Are you sure?"
          message={`Move ${describe(deleting)} to Trash?`}
          confirmLabel="Yes, move to Trash"
          onConfirm={() => moveToTrash(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
      {creating && <CreateItemDialog kind={creating} onCreate={create} onClose={closeDialog} />}
      {(pickable.length > 1 || (selecting && pickable.length > 0)) && (
        <SelectionTray
          count={pickable.length}
          onTrash={
            pickable.every(canTrash)
              ? () => setDeleting(pickable.map((item) => item.id))
              : undefined
          }
          onClear={clear}
        />
      )}
    </section>
  );
}
