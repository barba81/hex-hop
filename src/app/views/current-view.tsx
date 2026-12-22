import ClipboardPage from "@/app/views/clipboard-page";
import GradientGeneratorPage from "@/app/views/gradient-generator-page";
import ImportExportPage from "@/app/views/import-export-page";
import PaletteGenerator from "@/app/views/palette-generator-page";
import QuickPalette from "@/app/views/quick-page";
import SettingsPage from "@/app/views/settings-page";
import { gradientsEnabled } from "@/config/constants";
import { useView } from "@/stores/view-store";

/** Shows the screen picked in the view store. */
const CurrentView = () => {
  const view = useView();

  switch (view) {
    case "clipboard":
      return <ClipboardPage />;
    case "gradient":
      // Hidden in the MVP (spec 0001, AC-16).
      return gradientsEnabled ? <GradientGeneratorPage /> : <ClipboardPage />;
    case "palette":
      return <PaletteGenerator />;
    case "quick-palette":
      return <QuickPalette />;
    case "import-export":
      return <ImportExportPage />;
    case "settings":
      return <SettingsPage />;
  }
};

export default CurrentView;
