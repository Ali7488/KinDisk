import { createContext, useContext } from "react";

const AuthContext = createContext("pending");

export function AuthProvider({ state = "pending", children }) {
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
