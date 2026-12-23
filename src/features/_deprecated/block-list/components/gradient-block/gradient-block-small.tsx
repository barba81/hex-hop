import type { GradientEntity } from "@/types/gradient";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Copy, Pen, Trash2 } from "lucide-react";
import { gradientToCssString } from "@/lib/gradient-to-css-string";
import { BlockOutline } from "@/features/_deprecated/block-list/components/block-outline";

type GradientBoxParams = {
  gradientEntity: GradientEntity;
};

export const GradientBlockSmall = ({ gradientEntity: gradientEntity }: GradientBoxParams) => {
  const gradientBackground = gradientToCssString(gradientEntity);

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <BlockOutline>
          <div className="flex w-full justify-between overflow-hidden bg-background">
            <div className="bg-checkerboard w-9">
              <div
                className="h-full w-full"
                style={{
                  backgroundImage: gradientBackground,
                }}
              />
            </div>

            <div className="flex flex-1 flex-row justify-between p-0.5 pr-2">
              <div className="flex" />

              <div className="flex h-full items-center gap-2">{gradientEntity.name}</div>
            </div>
          </div>
        </BlockOutline>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        <ContextMenuItem className="gap-2">
          <Pen className="size-4" />
          Edit
        </ContextMenuItem>

        <ContextMenuItem className="gap-2">
          <Copy className="size-4" />
          Copy
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem variant="destructive" className="gap-2">
          <Trash2 className="size-4" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};
export default GradientBlockSmall;
