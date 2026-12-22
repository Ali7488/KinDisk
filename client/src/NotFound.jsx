import { useEffect } from "react";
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
      <p className="page-description">This address is unavailable.</p>
      {target ? (
        <p>
          Taking you to {target === "/" ? "your files" : "sign in"} shortly.{" "}
          <a href={target} onClick={(event) => link(event, target)}>
            Continue now
          </a>
        </p>
      ) : (
        <p>
          Sign-in status is unavailable.{" "}
          <a href="/" onClick={(event) => link(event, "/")}>
            Go to files
          </a>{" "}
          or{" "}
          <a href="/login" onClick={(event) => link(event, "/login")}>
            sign in
          </a>
          .
        </p>
      )}
    </>
  );
}
