import { Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { toggleBigView, useIsQuickView } from "@/stores/view-store";

/** Switches between the quick view (small window) and the big views (maximized window). */
const ViewSizeButton = () => {
  const isQuick = useIsQuickView();
  const label = isQuick ? "Open big view" : "Back to quick view";

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={label} onClick={() => void toggleBigView()}>
            {isQuick ? <Maximize2 /> : <Minimize2 />}
          </Button>
        }
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};

export default ViewSizeButton;
