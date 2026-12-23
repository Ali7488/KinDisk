import Brand from "../../components/brand/Brand.jsx";
import styles from "./LoginPage.module.css";

export default function LoginPage({ onBrowseFiles }) {
  function preventUnconnectedSignIn(event) {
    event.preventDefault();
    event.currentTarget.reset();
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Brand />
      </header>
      <main id="login" className={styles.main} tabIndex={-1}>
        <div className={styles.panel}>
          <h1>Sign in</h1>
          {/* Keep inputs and submission disabled until authentication is integrated. */}
          <form onSubmit={preventUnconnectedSignIn} autoComplete="off">
            <label htmlFor="username">Username</label>
            <input id="username" type="text" autoComplete="off" disabled />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="off" disabled />
            <button className="primary-button" type="submit" disabled>
              Sign in
            </button>
          </form>
          <a className={`secondary-button ${styles.back}`} href="/" onClick={onBrowseFiles}>
            Back to files
          </a>
        </div>
      </main>
    </div>
  );
}
