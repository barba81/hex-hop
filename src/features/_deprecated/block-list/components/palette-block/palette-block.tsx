import type { PaletteEntity } from "@/types/block";
import { togglePalette, useIsPaletteOpen } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import { deleteBlocks } from "@/features/_deprecated/block-list/actions/delete-blocks";
import { startEdit } from "@/features/_deprecated/block-list/actions/edit-color";
import { useBlockDropDisabled, useLineDropDisabled } from "@/features/_deprecated/block-list/hooks/use-drop-disabled";
import { useBlock, useChildBlockIds } from "@/stores/blocks-store";
import { ChevronDown, Pen, Trash2 } from "lucide-react";
import { gradientToCssString } from "@/lib/gradient-to-css-string";
import React from "react";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@/components/ui/context-menu";
import { Button } from "@/components/ui/button";
import InnerBlock from "@/features/_deprecated/block-list/components/palette-block/inner-block";
import DroppableLine from "@/components/drag-and-drop/drop-line";
import { BaseDraggableOutlineBlock } from "@/components/drag-and-drop/base-outline-dnd-block";
import { coloBackground } from "@/features/_deprecated/block-list/utils/color-format-changer";

type PaletteBoxParams = {
  paletteEntity: PaletteEntity
};

const PaletteTopBar = ({ blockId }: { blockId: number }) => {
  const block = useBlock(blockId);

  switch (block?.kind) {
    case "color":
      return (
        <div
          key={blockId}
          className="w-full h-full"
          style={{ backgroundColor: coloBackground(block) }}
        />
      );

    case "gradient":
      return (
        <div
          key={blockId}
          className="w-full h-full"
          style={{ backgroundImage: gradientToCssString(block) }}
        />
      );

    default:
      return null;
  }
}


type PaletteBlockBaseParams = {
  paletteEntity: PaletteEntity,
  colorBlocksId: number[],
  isOpen: boolean
};

const PaletteBlockBase = ({ colorBlocksId, paletteEntity, isOpen }: PaletteBlockBaseParams) => {
  
  return <div className="grid grid-rows-2 w-full h-full overflow-hidden bg-background">
    <div className="bg-checkerboard flex w-full">
      {
        colorBlocksId.map((id) => (<PaletteTopBar blockId={id} key={id} />))
      }
    </div>

    <div className="  flex flex-row justify-end items-center ">
      <div className="text-sm">
        {paletteEntity.name}
      </div>
      <Button
        size='icon-sm'
        variant='ghost'
        onClick={() => togglePalette(paletteEntity.id)}
        className=" hover:bg-secondary  flex items-center justify-center cursor-pointer"
      >
        <ChevronDown className="transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </Button>
    </div>

  </div>
}


type PaletteDropDownCardParams = {
  paletteEntity: PaletteEntity,
  colorBlocksId: number[]
};

const PaletteDropDownCard = ({ paletteEntity, colorBlocksId }: PaletteDropDownCardParams) => {
  const lineDropDisabled = useLineDropDisabled(paletteEntity.id);
  return <div className="w-full dark:bg-neutral-900/70 rounded-b-md border-2 border-t-0 px-1">
    <div className="flex flex-col  border-neutral-700 ">
      <DroppableLine id={`drop:start:${paletteEntity.id}`} blockId={-1} key='drop:start' palette={paletteEntity.id} disabled={lineDropDisabled} />
      {

        colorBlocksId.map((blockId) => (
          <React.Fragment key={blockId}>
            <InnerBlock blockId={blockId} />
            <DroppableLine id={`drop:${blockId}`} blockId={blockId} palette={paletteEntity.id} disabled={lineDropDisabled} />
          </React.Fragment>
        ))
      }
    </div>
  </div>
}


const PaletteBlock = ({ paletteEntity }: PaletteBoxParams) => {
  const colorBlocksId = useChildBlockIds(paletteEntity.id);
  const isOpen = useIsPaletteOpen(paletteEntity.id);
  const dropDisabled = useBlockDropDisabled(paletteEntity);

  return <ContextMenu>
    <ContextMenuTrigger>
      <BaseDraggableOutlineBlock block={paletteEntity} dropDisabled={dropDisabled}>
        <PaletteBlockBase colorBlocksId={colorBlocksId} paletteEntity={paletteEntity} isOpen={isOpen} />
      </BaseDraggableOutlineBlock>
      {isOpen ? <PaletteDropDownCard colorBlocksId={colorBlocksId} paletteEntity={paletteEntity} /> : null
      }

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
};

export default PaletteBlock;