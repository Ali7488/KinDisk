import React from "react";
import { createRoot } from "react-dom/client";
import ContentsApp from "./ContentsApp.jsx";
import "./styles/tokens.css";
import "./styles/fonts.css";
import "./styles/global.css";

// Only `yarn demo` (Vite's "demo" mode) loads the demo. Other builds drop this import entirely.
const Root =
  import.meta.env.MODE === "demo" ? (await import("./demo/DemoApp.jsx")).default : ContentsApp;

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
