import Brand from "./Brand.jsx";

export default function LoginPage({ onBrowseFiles }) {
  function preventUnconnectedSignIn(event) {
    event.preventDefault();
    event.currentTarget.reset();
  }

  return (
    <div className="login-page">
      <header className="login-header">
        <Brand />
      </header>
      <main id="login" className="login-main" tabIndex={-1}>
        <div className="login-panel">
          <h1>Sign in</h1>
          <p id="sign-in-status" className="login-note" role="status">
            Sign-in is currently unavailable.
          </p>
          {/* Keep inputs and submission disabled until authentication is integrated. */}
          <form
            onSubmit={preventUnconnectedSignIn}
            autoComplete="off"
            aria-describedby="sign-in-status"
          >
            <label htmlFor="username">Username</label>
            <input id="username" type="text" autoComplete="off" disabled />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="off" disabled />
            <button className="primary-button" type="submit" disabled>
              Sign in
            </button>
          </form>
          <a className="login-back" href="/" onClick={onBrowseFiles}>
            Back to files
          </a>
        </div>
      </main>
    </div>
  );
}
