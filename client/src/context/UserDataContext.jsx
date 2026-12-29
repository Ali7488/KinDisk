import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext.jsx";
import { parseContents, parseStorage, parseTrash } from "../utils/contents.js";
import { request } from "../utils/request.js";

const API = "/api/user";
const EMPTY = [];
const NO_NAME = { username: "" };
const asIs = (data) => data;
const IDLE = { status: "idle", data: null, error: "" };

// Exported so the demo can provide the same interface from memory.
// eslint-disable-next-line react-refresh/only-export-components
export const UserDataContext = createContext(null);

// One request to the API. The ref holds the status between renders: StrictMode runs a page's effect
// twice before the first setState is visible, and the second run has to see "loading".
function useList(url, parse, send) {
  const [state, setState] = useState(IDLE);
  const status = useRef("idle");
  const latest = useRef(null);

  const refresh = useCallback(async () => {
    latest.current?.abort();
    const controller = new AbortController();
    latest.current = controller;
    status.current = "loading";
    setState((current) => ({ ...current, status: "loading", error: "" }));
    let next;
    try {
      const data = parse(await send(url, { signal: controller.signal }));
      next = { status: "loaded", data };
    } catch (error) {
      next = { status: "idle", error: error.message };
    }
    // An aborted request always has a newer one, or a reset, that already set the status.
    if (latest.current !== controller) return;
    status.current = next.status;
    setState((current) => ({ ...current, ...next }));
  }, [url, parse, send]);

  const load = useCallback(async () => {
    if (status.current === "idle") await refresh();
  }, [refresh]);

  const reset = useCallback(() => {
    latest.current?.abort();
    latest.current = null;
    status.current = "idle";
    setState(IDLE);
  }, []);

  const list = useMemo(
    () => ({
      data: state.data,
      items: state.data ?? EMPTY,
      status: state.status,
      error: state.error,
      // True until there is something to show, so a refetch keeps the rows on screen.
      loading: !state.data && !state.error,
    }),
    [state],
  );
  return { list, load, refresh, reset };
}

function pathOf(item) {
  return `${API}/${item.kind === "Folder" ? "folders" : "files"}/${item.id}`;
}

export function UserDataProvider({ children }) {
  const { user, expire } = useAuth();

  const send = useCallback(
    async (url, options) => {
      try {
        return await request(url, options);
      } catch (error) {
        if (error.status === 401) expire?.();
        throw error;
      }
    },
    [expire],
  );

  const {
    list: contents,
    load: loadContents,
    refresh: refreshContents,
    reset: resetContents,
  } = useList(`${API}/contents`, parseContents, send);
  const {
    list: trash,
    load: loadTrash,
    refresh: refreshTrash,
    reset: resetTrash,
  } = useList(`${API}/trash`, parseTrash, send);

  const {
    list: storage,
    load: loadStorage,
    reset: resetStorage,
  } = useList(`${API}/storage`, parseStorage, send);
  const { list: me, load: loadUser, reset: resetUser } = useList(`${API}/me`, asIs, send);

  // One person's files must not be there for the next one.
  const owner = useRef(null);
  useEffect(() => {
    const id = user?.user_id ?? null;
    if (owner.current && owner.current !== id) {
      resetContents();
      resetTrash();
      resetStorage();
      resetUser();
    }
    owner.current = id;
  }, [user, resetContents, resetTrash, resetStorage, resetUser]);

  // Changes reject with the server's message. A failed refetch shows up as the list's own error.
  const actions = useMemo(() => {
    const refreshBoth = () => Promise.all([refreshContents(), refreshTrash()]);
    return {
      async createFolder({ name, parentId }) {
        const body = { folder_name: name, parent_folder_id: parentId };
        await send(`${API}/folders`, { method: "POST", body });
        await refreshContents();
      },
      async rename(item, name) {
        const body = item.kind === "Folder" ? { folder_name: name } : { file_name: name };
        await send(pathOf(item), { method: "PATCH", body });
        await refreshContents();
      },
      async move(item, folderId) {
        const folder = item.kind === "Folder";
        const body = folder ? { parent_folder_id: folderId } : { folder_id: folderId };
        const path = `${pathOf(item)}/${folder ? "parent" : "folder"}`;
        await send(path, { method: "PATCH", body });
        await refreshContents();
      },
      async moveToTrash(items) {
        const results = await Promise.allSettled(
          items.map((item) => send(`${pathOf(item)}/trash`, { method: "POST" })),
        );
        const failed = results.filter((result) => result.status === "rejected");
        if (failed.length < items.length) await refreshBoth();
        if (!failed.length) return;
        const { message } = failed[0].reason;
        throw new Error(
          items.length === 1
            ? message
            : `${failed.length} of ${items.length} items could not be moved to Trash. ${message}`,
        );
      },
      // Without a folder it goes back where it was. The server answers 409 when that place is in
      // the trash, and then needs a folder, or null for the top level.
      async restore(item, folderId) {
        const body = folderId === undefined ? undefined : { destination_folder_id: folderId };
        await send(`${pathOf(item)}/restore`, { method: "POST", body });
        await refreshBoth();
      },
    };
  }, [send, refreshContents, refreshTrash]);

  // The server has no sharing or transfers yet, and no way to create a file or
  // delete one for good. `createFile` and `purge` are left out so the pages disable their buttons.
  const value = useMemo(
    () => ({
      contents,
      trash: { ...trash, bytes: null },
      sharedItems: EMPTY,
      storage: storage.data,
      user: me.data ?? NO_NAME,
      transfers: EMPTY,
      loadContents,
      loadTrash,
      loadStorage,
      loadUser,
      ...actions,
    }),
    [contents, trash, storage, me, loadContents, loadTrash, loadStorage, loadUser, actions],
  );
  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUserData() {
  return useContext(UserDataContext);
}
