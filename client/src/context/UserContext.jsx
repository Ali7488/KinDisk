import { createContext, useContext, useMemo, useState } from "react";

// Stands in for the signed-in user until authentication exists.
const DEMO_USER = { username: "demo", role: "Administrator" };
const UserContext = createContext({ user: DEMO_USER, picture: null, setPicture() {} });

export function UserProvider({ user = DEMO_USER, children }) {
  // The chosen profile picture. Kept for this visit only: there is nowhere to save it yet.
  const [picture, setPicture] = useState(null);
  const value = useMemo(() => ({ user, picture, setPicture }), [user, picture]);
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUser() {
  return useContext(UserContext).user;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePicture() {
  const { picture, setPicture } = useContext(UserContext);
  return [picture, setPicture];
}
