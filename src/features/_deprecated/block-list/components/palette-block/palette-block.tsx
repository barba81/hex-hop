import type { PaletteEntity } from "@/types/block";
import {
  togglePalette,
  useIsPaletteOpen,
} from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import { deleteBlocks } from "@/features/_deprecated/block-list/actions/delete-blocks";
import { startEdit } from "@/features/_deprecated/block-list/actions/edit-color";
import { useBlock, useChildBlockIds } from "@/stores/blocks-store";
import { ChevronDown, Pen, Trash2 } from "lucide-react";
import { gradientToCssString } from "@/lib/gradient-to-css-string";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Button } from "@/components/ui/button";
import InnerBlock from "@/features/_deprecated/block-list/components/palette-block/inner-block";
import { BlockOutline } from "@/features/_deprecated/block-list/components/block-outline";
import { coloBackground } from "@/features/_deprecated/block-list/utils/color-format-changer";

type PaletteBoxParams = {
  paletteEntity: PaletteEntity;
};

const PaletteTopBar = ({ blockId }: { blockId: number }) => {
  const block = useBlock(blockId);

  switch (block?.kind) {
    case "color":
      return (
        <div key={blockId} className="h-full w-full" style={{ backgroundColor: coloBackground(block) }} />
      );

    case "gradient":
      return (
        <div
          key={blockId}
          className="h-full w-full"
          style={{ backgroundImage: gradientToCssString(block) }}
        />
      );

    default:
      return null;
  }
};

type PaletteBlockBaseParams = {
  paletteEntity: PaletteEntity;
  colorBlocksId: number[];
  isOpen: boolean;
};

const PaletteBlockBase = ({ colorBlocksId, paletteEntity, isOpen }: PaletteBlockBaseParams) => {
  return (
    <div className="grid h-full w-full grid-rows-2 overflow-hidden bg-background">
      <div className="bg-checkerboard flex w-full">
        {colorBlocksId.map((id) => (
          <PaletteTopBar blockId={id} key={id} />
        ))}
      </div>

      <div className="flex flex-row items-center justify-end">
        <div className="text-sm">{paletteEntity.name}</div>
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={() => togglePalette(paletteEntity.id)}
          className="flex cursor-pointer items-center justify-center hover:bg-secondary"
        >
          <ChevronDown
            className="transition-transform duration-200"
            style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
          />
        </Button>
      </div>
    </div>
  );
};

const PaletteDropDownCard = ({ colorBlocksId }: { colorBlocksId: number[] }) => {
  return (
    <div className="w-full rounded-b-md border-2 border-t-0 p-1 dark:bg-neutral-900/70">
      <div className="flex flex-col gap-1 border-neutral-700">
        {colorBlocksId.map((blockId) => (
          <InnerBlock key={blockId} blockId={blockId} />
        ))}
      </div>
    </div>
  );
};

const PaletteBlock = ({ paletteEntity }: PaletteBoxParams) => {
  const colorBlocksId = useChildBlockIds(paletteEntity.id);
  const isOpen = useIsPaletteOpen(paletteEntity.id);

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <BlockOutline>
          <PaletteBlockBase colorBlocksId={colorBlocksId} paletteEntity={paletteEntity} isOpen={isOpen} />
        </BlockOutline>
        {isOpen ? <PaletteDropDownCard colorBlocksId={colorBlocksId} /> : null}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-auto">
        <ContextMenuItem className="gap-2" onClick={() => startEdit(paletteEntity.blockId)}>
          <Pen className="size-4" />
          Edit
        </ContextMenuItem>

        <ContextMenuSeparator />
        <ContextMenuItem
          variant="destructive"
          className="gap-2"
          onClick={() => void deleteBlocks([paletteEntity.blockId])}
        >
          <Trash2 className="size-4" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default PaletteBlock;
