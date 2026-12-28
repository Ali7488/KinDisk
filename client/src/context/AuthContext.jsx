import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AUTH_ROUTES } from "./authRoutes.js";
import { request } from "../utils/request.js";

const SIGNED_OUT = { status: "signed-out", user: null, error: "" };
const PENDING = { ...SIGNED_OUT, status: "pending" };
const AuthContext = createContext(PENDING);

// `state` fixes the status and turns the requests off, for the demo and until AUTH_ROUTES exists.
export function AuthProvider({ state, routes = AUTH_ROUTES, children }) {
  const [session, setSession] = useState(PENDING);
  const checked = useRef(false);
  const changes = useRef(0);
  const enabled = Boolean(routes) && !state;

  const change = useCallback((next) => {
    changes.current++;
    setSession(next);
  }, []);

  useEffect(() => {
    if (!enabled || checked.current) return;
    checked.current = true;
    const before = changes.current;
    async function check() {
      let found;
      try {
        found = { status: "signed-in", user: await request(routes.session), error: "" };
      } catch (error) {
        found = { ...SIGNED_OUT, error: error.status === 401 ? "" : error.message };
      }
      if (changes.current === before) setSession(found);
    }
    void check();
  }, [enabled, routes]);

  const signIn = useCallback(
    async ({ username, password }) => {
      const user = await request(routes.signIn, { method: "POST", body: { username, password } });
      change({ status: "signed-in", user, error: "" });
    },
    [routes, change],
  );

  const signOut = useCallback(async () => {
    try {
      await request(routes.signOut, { method: "POST" });
      change(SIGNED_OUT);
    } catch (error) {
      if (error.status === 401) change(SIGNED_OUT);
      else setSession((current) => ({ ...current, error: error.message }));
    }
  }, [routes, change]);

  // For any request that comes back 401: the session ended on the server.
  const expire = useCallback(() => change(SIGNED_OUT), [change]);

  const value = useMemo(
    () =>
      enabled
        ? { ...session, signIn, signOut, expire }
        : { ...PENDING, status: state ?? "pending" },
    [enabled, session, signIn, signOut, expire, state],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
