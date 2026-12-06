export default function MockLogin({ onContinue, onBrowseFiles }) {
  function continueToMock(event) {
    event.preventDefault();
    // Discard the form without reading, checking or sending either input.
    event.currentTarget.reset();
    onContinue();
  }

  return (
    <div className="login-page">
      <header className="login-header">
        <span className="brand">
          KinDisk
          <span className="brand-dot" aria-hidden="true">
            .
          </span>
        </span>
        <span>Frontend mock</span>
      </header>
      <main id="login" className="login-main" tabIndex={-1}>
        <div className="login-panel">
          <p className="login-eyebrow">Mock sign-in only</p>
          <h1>Sign in</h1>
          <p id="login-note" className="login-note">
            Use made-up details or leave both fields empty. Nothing is checked or saved.
          </p>
          <form onSubmit={continueToMock} autoComplete="off" aria-describedby="login-note">
            <label htmlFor="demo-username">
              Demo username <span>(optional)</span>
            </label>
            <input
              id="demo-username"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={120}
              placeholder="A fictional username"
            />
            <label htmlFor="demo-password">
              Demo password <span>(optional)</span>
            </label>
            <input
              id="demo-password"
              type="password"
              autoComplete="new-password"
              maxLength={120}
              placeholder="Sample text only"
            />
            <button className="primary-button" type="submit">
              Continue to mock
            </button>
          </form>
          <a className="login-back" href="/" onClick={onBrowseFiles}>
            Browse files instead
          </a>
          <p className="login-footnote">This screen does not create an account or sign you in.</p>
        </div>
      </main>
    </div>
  );
}
