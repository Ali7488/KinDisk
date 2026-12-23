import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
const defaults = { theme: "system", motion: "system", clock: "24", timestamps: "relative" };
const UserPreferencesContext = createContext({ preferences: defaults, update: () => {} });
// Follows one media query, so "System" settings change as the operating system does.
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
  const [preferences, setPreferences] = useState(defaults);
  const darkSystem = useMediaQuery("(prefers-color-scheme: dark)");
  const reducedSystem = useMediaQuery("(prefers-reduced-motion: reduce)");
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
// Shared by the file rows and settings; no storage or network side effects.
// eslint-disable-next-line react-refresh/only-export-components
export function useUserPreferences() {
  return useContext(UserPreferencesContext);
}
