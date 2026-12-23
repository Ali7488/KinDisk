import { createContext, useContext } from "react";

const AuthContext = createContext("pending");

// A stub: it only passes on the state it is given ("pending", "signed-out" or "signed-in").
// Real authentication goes here: find the session and provide its state instead of the prop.
export function AuthProvider({ state = "pending", children }) {
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
