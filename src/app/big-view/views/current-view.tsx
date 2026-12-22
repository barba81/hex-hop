import QuickView from "@/app/quick-view/quick-view";
import GradientGeneratorPage from "@/app/big-view/views/gradient-generator-page";
import ImportExportPage from "@/app/big-view/views/import-export-page";
import PaletteGenerator from "@/app/big-view/views/palette-generator-page";
import QuickPalette from "@/app/big-view/views/quick-page";
import SettingsPage from "@/app/big-view/views/settings-page";
import { gradientsEnabled } from "@/config/constants";
import { useView } from "@/stores/view-store";

/** Shows the screen picked in the view store. */
const CurrentView = () => {
  const view = useView();

  switch (view) {
    case "clipboard":
      return <QuickView />;
    case "gradient":
      // Hidden in the MVP (spec 0001, AC-16).
      return gradientsEnabled ? <GradientGeneratorPage /> : <QuickView />;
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
