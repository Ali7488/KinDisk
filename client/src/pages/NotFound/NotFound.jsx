import { useEffect } from "react";
import styles from "./NotFound.module.css";
export default function NotFound({ authState = "pending", navigate, link, delay = 2000 }) {
  const target = authState === "signed-in" ? "/" : authState === "signed-out" ? "/login" : null;
  useEffect(() => {
    if (!target) return;
    const timer = setTimeout(() => navigate(target, { replace: true }), delay);
    return () => clearTimeout(timer);
  }, [target, navigate, delay]);
  return (
    <>
      <h1>Page not found</h1>
      <div className={styles.actions}>
        {target ? (
          <a className="secondary-button" href={target} onClick={(event) => link(event, target)}>
            Go to {target === "/" ? "your files" : "sign in"}
          </a>
        ) : (
          <>
            <a className="secondary-button" href="/" onClick={(event) => link(event, "/")}>
              Go to files
            </a>
            <a
              className="secondary-button"
              href="/login"
              onClick={(event) => link(event, "/login")}
            >
              Sign in
            </a>
          </>
        )}
      </div>
    </>
  );
}
