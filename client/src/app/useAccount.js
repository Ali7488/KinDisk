import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { useUser } from "../context/UserContext.jsx";
import { useUserData } from "../context/UserDataContext.jsx";

export function useAccount() {
  const navigate = useNavigate();
  const auth = useAuth();
  const data = useUserData();
  const signedInUser = useUser();
  return {
    // Until sign-in exists, the name comes from the API. After that, the session already has it.
    account: (auth.user ? null : data.user) ?? signedInUser,
    switchAccount: () => navigate("/login"),
    signOut: auth.signOut ?? (() => navigate("/")),
  };
}
