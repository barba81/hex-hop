import App from "@/app/app";
import { AppErrorBoundary } from "@/components/error/app-error-boundary";
import React from "react";
import ReactDOM from "react-dom/client";
import { applySavedTheme } from "@/lib/theme";
import { initApp } from "@/app/init";

applySavedTheme();
void initApp();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);
