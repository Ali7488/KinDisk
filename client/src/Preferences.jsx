import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
const defaults = { theme: "system", clock: "24", timestamps: "relative" };
const PreferencesContext = createContext({ preferences: defaults, update: () => {} });
function subscribe(listener) {
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  media?.addEventListener("change", listener);
  return () => media?.removeEventListener("change", listener);
}
function darkSnapshot() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}
export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(defaults);
  const darkSystem = useSyncExternalStore(subscribe, darkSnapshot, () => false);
  useEffect(() => {
    document.documentElement.dataset.theme =
      preferences.theme === "system" ? (darkSystem ? "dark" : "light") : preferences.theme;
  }, [preferences.theme, darkSystem]);
  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        update: (key, value) => setPreferences((current) => ({ ...current, [key]: value })),
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}
// Shared by the file rows and settings; no storage or network side effects.
// eslint-disable-next-line react-refresh/only-export-components
export function usePreferences() {
  return useContext(PreferencesContext);
}
