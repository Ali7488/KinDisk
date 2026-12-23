import React from "react";
import { createRoot } from "react-dom/client";
import ContentsApp from "./app/ContentsApp.jsx";
import "./styles/tokens.css";
import "./styles/fonts.css";
import "./styles/global.css";

// Only `yarn demo` (Vite's "demo" mode) loads the demo. Other builds drop this import entirely.
const Root =
  import.meta.env.MODE === "demo" ? (await import("./demo/DemoApp.jsx")).default : ContentsApp;

// No login exists yet, so the local dev server counts as signed in. A production build stays
// "pending" until real authentication reports a state.
const authState = import.meta.env.DEV ? "signed-in" : undefined;

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root authState={authState} />
  </React.StrictMode>,
);
