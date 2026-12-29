import { useState } from "react";
import { Link, useNavigate } from "react-router";
import Brand from "../../components/brand/Brand.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import styles from "./LoginPage.module.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn, error: sessionError } = useAuth();
  const [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [pending, setPending] = useState(false);
  const message = error || sessionError;

  async function submit(event) {
    event.preventDefault();
    if (!signIn || pending) return;
    setError("");
    setPending(true);
    try {
      await signIn({ username, password });
      navigate("/", { replace: true });
    } catch (caught) {
      setError(caught.message);
      setPassword("");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Brand />
      </header>
      <main id="login" className={styles.main} tabIndex={-1}>
        <div className={styles.panel}>
          <h1>Sign in</h1>
          <form onSubmit={submit}>
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={!signIn}
            />
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={!signIn}
            />
            {message && (
              <p className="field-error" role="alert">
                {message}
              </p>
            )}
            <button className="primary-button" type="submit" disabled={!signIn || pending}>
              {pending ? "Signing in…" : "Sign in"}
            </button>
          </form>
          <Link className={`secondary-button ${styles.back}`} to="/">
            Back to files
          </Link>
        </div>
      </main>
    </div>
  );
}
