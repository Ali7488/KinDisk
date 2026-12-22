import { useState } from "react";
import { usePreferences } from "./Preferences.jsx";
import { formatTimestamp } from "./lib/format.js";
export default function SettingsPage() {
  const { preferences, update } = usePreferences();
  const [reference] = useState(() => Date.now() - 95 * 60000);
  return (
    <>
      <h1>Settings</h1>
      <p className="page-description">Appearance and account preferences</p>
      <form className="settings-form" onSubmit={(event) => event.preventDefault()}>
        <fieldset>
          <legend>Appearance</legend>
          <label htmlFor="theme">Theme</label>
          <select
            id="theme"
            value={preferences.theme}
            onChange={(event) => update("theme", event.target.value)}
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </fieldset>
        <fieldset>
          <legend>Date and time</legend>
          <label htmlFor="clock">Clock format</label>
          <select
            id="clock"
            value={preferences.clock}
            onChange={(event) => update("clock", event.target.value)}
          >
            <option value="24">24-hour</option>
            <option value="12">12-hour</option>
          </select>
          <label htmlFor="timestamp-style">Timestamp display</label>
          <select
            id="timestamp-style"
            value={preferences.timestamps}
            onChange={(event) => update("timestamps", event.target.value)}
          >
            <option value="relative">Relative</option>
            <option value="exact">Exact</option>
          </select>
          <p className="timestamp-example">
            Display example:{" "}
            <output>
              {formatTimestamp(reference, {
                style: preferences.timestamps,
                clock: preferences.clock,
              })}
            </output>
          </p>
        </fieldset>
        <fieldset>
          <legend>Account</legend>
          <p>Account details are unavailable.</p>
        </fieldset>
        <p className="settings-footnote">Preferences apply until this page is reloaded.</p>
      </form>
    </>
  );
}
