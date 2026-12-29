import { Navigate, Outlet } from "react-router";
import Spinner from "../components/feedback/Spinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import styles from "./App.module.css";

// The routes inside this one need a signed-in user.
export default function RequireUser() {
  const { status } = useAuth();
  if (status === "signed-out") return <Navigate to="/login" replace />;
  if (status !== "signed-in")
    return (
      <main id="page-content" className={styles.authPending} tabIndex={-1}>
        <Spinner loading />
      </main>
    );
  return <Outlet />;
}
