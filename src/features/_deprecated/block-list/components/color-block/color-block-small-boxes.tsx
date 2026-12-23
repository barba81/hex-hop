import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Copy, Pen, Trash2 } from "lucide-react";
import { BlenderIcon, CSSIcon, TailwindIcon } from "@/components/_deprecated/icons/custom-icon";
import { BlockOutline } from "@/features/_deprecated/block-list/components/block-outline";
import type { ColorEntity } from "@/types/color";
import { coloBackground } from "@/features/_deprecated/block-list/utils/color-format-changer";
import { useColorBlock } from "@/features/_deprecated/block-list/hooks/use-color-block";

type ColorBlockViewParams = {
  colorEntity: ColorEntity;
};

const ColorBlock = ({ colorEntity }: ColorBlockViewParams) => {
  const { startEdit, deleteBlocks } = useColorBlock();
  const backgroundCss = coloBackground(colorEntity);

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <BlockOutline>
          <div className={`flex w-full justify-between overflow-hidden bg-background`}>
            <div className={`bg-checkerboard w-9`}>
              <div
                className="h-full w-full"
                style={{
                  backgroundColor: backgroundCss,
                }}
              />
            </div>
            <div className="flex flex-1 flex-row justify-between p-0.5 pr-2">
              <div className="flex w-5 gap-1">
                <CSSIcon size={5} />
                <BlenderIcon size={5} />
                <TailwindIcon size={5} />
              </div>
              <div className="flex h-full items-center gap-2">{colorEntity.name}</div>
            </div>
          </div>
        </BlockOutline>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-20">
        <ContextMenuItem className="gap-2" onClick={() => startEdit(colorEntity.blockId)}>
          <Pen className="size-4" />
          Edit
        </ContextMenuItem>

        <ContextMenuItem className="gap-2" onClick={() => {}}>
          <Copy className="size-4" />
          Copy
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          variant="destructive"
          className="gap-2"
          onClick={() => void deleteBlocks([colorEntity.blockId])}
        >
          <Trash2 className="size-4" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default ColorBlock;
