import React from "react";
import { createRoot } from "react-dom/client";
import ContentsApp from "./ContentsApp.jsx";
import "./styles/tokens.css";
import "./styles/fonts.css";
import "./styles/global.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ContentsApp />
  </React.StrictMode>,
);
