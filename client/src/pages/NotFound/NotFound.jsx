import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext.jsx";
import styles from "./NotFound.module.css";

const DELAY = 2000;

export default function NotFound() {
  const navigate = useNavigate();
  const { status } = useAuth();
  const target = status === "signed-in" ? "/" : status === "signed-out" ? "/login" : null;
  useEffect(() => {
    if (!target) return;
    const timer = setTimeout(() => navigate(target, { replace: true }), DELAY);
    return () => clearTimeout(timer);
  }, [target, navigate]);
  return (
    <>
      <h1>Page not found</h1>
      <div className={styles.actions}>
        {target ? (
          <Link className="secondary-button" to={target}>
            Go to {target === "/" ? "your files" : "sign in"}
          </Link>
        ) : (
          <>
            <Link className="secondary-button" to="/">
              Go to files
            </Link>
            <Link className="secondary-button" to="/login">
              Sign in
            </Link>
          </>
        )}
      </div>
    </>
  );
}
