import App from "@/app/app";
import GradientGeneratorPage from "@/app/routes/gradient-generator-page";
import ImportExportPage from "@/app/routes/import-export-page";
import PaletteGenerator from "@/app/routes/palette-generator-page";
import { SettingsColorBlock } from "@/features/settings/components/settings-color-block";
import { SettingsDanger } from "@/features/settings/components/settings-danger";
import { SettingsGradientBlock } from "@/features/settings/components/settings-gradient-block";
import { SettingsPaletteBlock } from "@/features/settings/components/settings-palette-block";
import SettingsPage from "@/app/routes/settings-page";
import { createBrowserRouter, isRouteErrorResponse, Navigate, useRouteError } from "react-router";
import ClipboardPage from "@/app/routes/clipboard-page";
import { gradientsEnabled } from "@/config/constants";
import QuickPalette from "@/app/routes/quick-page";


export const router = createBrowserRouter([
  {
    path: "/",
    ErrorBoundary: RootErrorBoundary,
    element: <App />,
    children: [
      {
        index: true,
        element: <ClipboardPage />,
      },
      ...(gradientsEnabled ? [{ path: "gradient", element: <GradientGeneratorPage /> }] : []),
      {
        path: "quick-palette",
        element: <QuickPalette />,
      },
      { 
        path: "palette",
        element: <PaletteGenerator />,
      },
      {
        path: "import-export",
        element: <ImportExportPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />,
        children: [
          {
            index: true,
            element: <Navigate to="color-block" replace />,
          },
          {
            path: "color-block",
            element: <SettingsColorBlock />,
          },
          ...(gradientsEnabled ? [{ path: "gradient-block", element: <SettingsGradientBlock /> }] : []),
          {
            path: "palette-block",
            element: <SettingsPaletteBlock />,
          },
          {
            path: "danger-settings",
            element: <SettingsDanger />,
          },
        ],
      },
    ],
  },
]);


function RootErrorBoundary() {
  const error = useRouteError();
  if (isRouteErrorResponse(error)) {
    return (
      <>
        <h1>
          {error.status} {error.statusText}
        </h1>
        <p>{error.data}</p>
      </>
    );
  } else if (error instanceof Error) {
    return (
      <div>
        <h1>Error</h1>
        <p>{error.message}</p>
        <p>The stack trace is:</p>
        <pre>{error.stack}</pre>
      </div>
    );
  } else {
    return <h1>Unknown Error</h1>;
  }
}