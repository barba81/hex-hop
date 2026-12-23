import ClipboardPage from "@/app/views/clipboard-page";
import ComponentsGallery from "@/app/views/components-gallery/components-gallery";
import GradientGeneratorPage from "@/app/views/gradient-generator-page";
import ImportExportPage from "@/app/views/import-export-page";
import PaletteGenerator from "@/app/views/palette-generator-page";
import QuickPalette from "@/app/views/quick-page";
import QuickView from "@/app/views/quick-view/quick-view";
import SettingsPage from "@/app/views/settings-page";
import { useView } from "@/stores/view-store";

const AppRouter = () => {
  const view = useView();

  switch (view) {
    case "quick":
      return <QuickView />;
    case "clipboard":
      return <ClipboardPage />;
    case "gradient":
      return <GradientGeneratorPage />;
    case "palette":
      return <PaletteGenerator />;
    case "quick-palette":
      return <QuickPalette />;
    case "import-export":
      return <ImportExportPage />;
    case "settings":
      return <SettingsPage />;
    case "components":
      return <ComponentsGallery />;
  }
};

export default AppRouter;
