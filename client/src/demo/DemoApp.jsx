import { useState } from "react";
import App from "../app/App.jsx";
import { createDemoData } from "./data.js";
import "./demo.css";

// Shown by `yarn demo` instead of ContentsApp. It makes no API requests.
export default function DemoApp() {
  const [data] = useState(() => createDemoData());
  return (
    <>
      <p className="demo-banner" role="note">
        <strong>Demo data.</strong> Every file, size and transfer here is invented. Nothing is
        saved.
      </p>
      <App {...data} authState="signed-in" />
    </>
  );
}
