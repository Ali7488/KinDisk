import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
const defaults = { theme: "system", motion: "system", clock: "24", timestamps: "relative" };
const STORAGE_KEY = "kindisk-preferences";

// Storage can be blocked or hold broken JSON. The defaults are used then.
function readPreferences() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return defaults;
  }
}
function savePreferences(preferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // They still apply until the page is closed.
  }
}

const UserPreferencesContext = createContext({ preferences: defaults, update: () => {} });
function useMediaQuery(query) {
  const subscribe = useCallback(
    (listener) => {
      const media = window.matchMedia?.(query);
      media?.addEventListener("change", listener);
      return () => media?.removeEventListener("change", listener);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  );
}
export function UserPreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(readPreferences);
  const darkSystem = useMediaQuery("(prefers-color-scheme: dark)");
  const reducedSystem = useMediaQuery("(prefers-reduced-motion: reduce)");
  useEffect(() => savePreferences(preferences), [preferences]);
  useEffect(() => {
    document.documentElement.dataset.theme =
      preferences.theme === "system" ? (darkSystem ? "dark" : "light") : preferences.theme;
  }, [preferences.theme, darkSystem]);
  useEffect(() => {
    document.documentElement.dataset.motion =
      preferences.motion === "system" ? (reducedSystem ? "reduce" : "full") : preferences.motion;
  }, [preferences.motion, reducedSystem]);
  return (
    <UserPreferencesContext.Provider
      value={{
        preferences,
        update: (key, value) => setPreferences((current) => ({ ...current, [key]: value })),
      }}
    >
      {children}
    </UserPreferencesContext.Provider>
  );
}
// eslint-disable-next-line react-refresh/only-export-components
export function useUserPreferences() {
  return useContext(UserPreferencesContext);
}
