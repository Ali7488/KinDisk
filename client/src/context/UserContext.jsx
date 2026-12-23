import { createContext, useContext } from "react";

// Stands in for the signed-in user until authentication exists.
const DEMO_USER = { username: "demo", role: "Administrator" };
const UserContext = createContext(DEMO_USER);

export function UserProvider({ user = DEMO_USER, children }) {
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUser() {
  return useContext(UserContext);
}
