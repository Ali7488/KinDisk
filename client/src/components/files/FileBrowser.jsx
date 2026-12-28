import { useEffect, useRef, useState } from "react";
import Breadcrumbs from "./Breadcrumbs.jsx";
import CreateItemDialog from "./CreateItemDialog.jsx";
import FileRow from "./FileRow.jsx";
import FileTable from "./FileTable.jsx";
import FileToolbar from "./FileToolbar.jsx";
import MoveDialog from "./MoveDialog.jsx";
import SelectionTray from "./SelectionTray.jsx";
import UploadInputs from "./UploadInputs.jsx";
import { useFileDrop } from "./useFileDrop.js";
import { useFileMove } from "./useFileMove.js";
import { useNow } from "./useNow.js";
import { useSelection } from "./useSelection.js";
import ConfirmDialog from "../dialogs/ConfirmDialog.jsx";
import Spinner from "../feedback/Spinner.jsx";
import ContextMenu from "../menus/ContextMenu.jsx";
import { useContextMenu } from "../menus/useContextMenu.js";
import { useUserPreferences } from "../../context/UserPreferences.jsx";
import {
  ancestorsOf,
  describeItems,
  itemPath,
  rowActions,
  searchItems,
  sortItems,
  filledFolders,
} from "../../utils/files.js";
import styles from "./FileBrowser.module.css";

const EMPTY = [];
const isTouch = () => window.matchMedia?.("(hover: none)").matches;
const canPickFolders = () => "webkitdirectory" in document.createElement("input");
const isShared = (item) => item.root === "Shared";

export default function FileBrowser({
  items = EMPTY,
  title = "My Files",
  folderId = null,
  search = "",
  searchPool = items,
  onLocationChange,
  onOpenFile,
  onCreateFolder,
  onCreateFile,
  onRename,
  onMoveFile,
  onTrash,
  loading = false,
  unavailable = false,
}) {
  const { preferences } = useUserPreferences();
  const [creating, setCreating] = useState(null),
    [deleting, setDeleting] = useState(null),
    [renaming, setRenaming] = useState(null),
    [moving, setMoving] = useState(null),
    [notice, setNotice] = useState(""),
    [sort, setSort] = useState(null);
  const area = useRef(null),
    fileInput = useRef(null),
    folderInput = useRef(null),
    previousFolder = useRef(folderId);
  const { menu, open: openMenu, close: closeMenu, restoreFocus } = useContextMenu();
  const now = useNow(items.length > 0 && preferences.timestamps === "relative");
  const selection = useSelection(Boolean(menu || creating || deleting || moving));
  const { selected, selecting, toggle, clear } = selection;
  const folder = items.find((item) => item.id === folderId && item.kind === "Folder");
  const missingFolder = Boolean(folderId) && !folder;
  const canCreate = Boolean(onCreateFolder) && !missingFolder;
  const children = items.filter((item) => item.parent === (folderId ?? null));
  const visible = sortItems(search.trim() ? searchItems(searchPool, search) : children, sort);
  const pickable = searchPool.filter((item) => selected.has(item.id));
  const filled = filledFolders(searchPool);
  const ancestors = folder ? [...ancestorsOf(folder, items), folder] : [];
  useEffect(() => {
    if (previousFolder.current !== folderId) {
      area.current?.querySelector("h1")?.focus();
      previousFolder.current = folderId;
    }
  }, [folderId]);
  function go(folder) {
    setNotice("");
    setRenaming(null);
    if (!selecting) selection.reset();
    onLocationChange?.({ folder, search: "" });
  }
  function open(item) {
    if (item.kind === "Folder") go(item.id);
    else
      onOpenFile?.(
        item.id,
        visible.filter((other) => other.kind !== "Folder").map((other) => other.id),
      );
  }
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
    if (canPickFolders()) folderInput.current.click();
    else setNotice("Folder selection is unavailable in this browser.");
  }
  const backgroundActions = [
    { id: "upload-file", label: "Upload file", run: () => fileInput.current.click() },
    { id: "upload-folder", label: "Upload folder", run: chooseFolder },
    { id: "create-folder", label: "Create folder", run: () => setCreating("Folder") },
    {
      id: "create-file",
      label: "Create file",
      disabled: !onCreateFile,
      run: () => setCreating("File"),
    },
  ];
  const canRename = (item) => Boolean(onRename) && !isShared(item);
  const canTrash = (item) => Boolean(onTrash) && !isShared(item);
  const itemsWith = (ids) => searchPool.filter((item) => ids.includes(item.id));
  async function moveToTrash(ids) {
    const trashed = itemsWith(ids);
    clear();
    try {
      await onTrash(trashed);
      setNotice(`Moved ${describeItems(trashed)} to Trash.`);
    } catch (error) {
      setNotice(error.message);
    }
  }
  async function moveFile(file, folderId) {
    const destination = searchPool.find((item) => item.id === folderId)?.name ?? title;
    await onMoveFile(file, folderId);
    setNotice(`Moved ${file.name} to ${destination}.`);
  }
  async function dropFile(file, folderId) {
    try {
      await moveFile(file, folderId);
    } catch (error) {
      setNotice(error.message);
    }
  }
  const move = useFileMove(dropFile);
  // The server can only move files, so folders are places to move to but cannot be moved.
  const canMove = (item) => Boolean(onMoveFile) && !isShared(item) && item.kind !== "Folder";
  function dragProps(item) {
    if (canMove(item)) return renaming === item.id ? undefined : move.source(item);
    return onMoveFile && !isShared(item) ? move.target(item.id) : undefined;
  }
  const startRename = (item) => setRenaming(item.id);
  const endRename = (item) => setRenaming((current) => (current === item.id ? null : current));
  function openRowMenu(event, item, keyboard = false) {
    openMenu(event, actionsFor(item), `Actions for ${item.name}`, keyboard);
  }
  function actionsFor(item) {
    return rowActions(item, {
      openFolder: go,
      showLocation: go,
      rename: canRename(item) ? startRename : undefined,
      moveTo: canMove(item) ? setMoving : undefined,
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
    const add = creating === "File" ? onCreateFile : onCreateFolder;
    await add({ name, parentId: folderId });
    setNotice(`Added ${name}.`);
  }
  function closeDialog() {
    setCreating(null);
    restoreFocus();
  }
  const drop = useFileDrop(canCreate, acknowledge);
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
      {folderId && (
        <Breadcrumbs title={title} ancestors={ancestors} onOpen={go} dropTarget={move.target} />
      )}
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
                drag={dragProps(item)}
                renaming={renaming === item.id}
                onRename={canRename(item) ? startRename : undefined}
                onSaveName={onRename}
                onRenameEnd={endRename}
                onRenameLateError={(item, error) =>
                  setNotice(`${item.name} was not renamed. ${error.message}`)
                }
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
          message={`Move ${describeItems(itemsWith(deleting))} to Trash?`}
          confirmLabel="Yes, move to Trash"
          onConfirm={() => moveToTrash(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
      {moving && (
        <MoveDialog
          file={moving}
          items={items}
          title={title}
          onMove={moveFile}
          onClose={() => setMoving(null)}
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
