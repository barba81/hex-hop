import "@/app/globals.css";
import App from "@/app/app";
import { registerDevShortcuts } from "@/app/dev-shortcuts";
import { AppErrorBoundary } from "@/components/error/app-error-boundary";
import { TooltipProvider } from "@/components/ui/tooltip";
import { applySavedTheme } from "@/lib/theme";
import { watchWindowFocus } from "@/lib/window-focus";
import { watchViewMode } from "@/stores/app-status-store";
import { moveWindow, Position } from "@tauri-apps/plugin-positioner";
import React from "react";
import ReactDOM from "react-dom/client";

// Startup, top to bottom. None of these wait for each other.
applySavedTheme();
void moveWindow(Position.TopRight);
void watchWindowFocus();
void watchViewMode();
if (import.meta.env.DEV) registerDevShortcuts();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <TooltipProvider>
        <App />
      </TooltipProvider>
    </AppErrorBoundary>
  </React.StrictMode>,
);
