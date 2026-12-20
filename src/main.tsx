import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { preloadPanelWidths } from "@/hooks/usePanelWidths";
import "./index.css";

// The saved panel widths are read first, so the panels don't jump after the first
// paint; the wait is capped, so a slow read never holds up the start.
void preloadPanelWidths().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
