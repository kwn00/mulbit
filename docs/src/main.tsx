import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "mulbit/styles.css";
import "./styles/site.css";
import "./styles/prose.css";
import { App } from "./app.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
