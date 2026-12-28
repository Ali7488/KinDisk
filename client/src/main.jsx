import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/fonts.css";
import "./styles/global.css";
import "./styles/buttons.css";
import "./styles/table.css";
import { AUTH_ROUTES } from "./context/authRoutes.js";
import App from "./app/App.jsx";

const Root = import.meta.env.MODE === "demo" ? (await import("./demo/DemoApp.jsx")).default : App;

const authState = import.meta.env.DEV && !AUTH_ROUTES ? "signed-in" : undefined;

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root authState={authState} />
  </React.StrictMode>,
);
