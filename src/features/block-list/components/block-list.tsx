import { DragDropProvider } from "@dnd-kit/react";
import { useIsEditing } from "@/features/block-list/stores/block-list-ui-store";
import { useBlock, useRootBlockIds } from "@/stores/blocks-store";
import EmptyClipboardPage from "@/features/block-list/components/empty-clipboard-page";
import React from "react";
import { handleDragEnd, handleDragStart } from "@/features/block-list/utils/drag-and-drop";
import ColorBlockEdit from "@/features/block-list/components/color-block/color-block-edit";
import PaletteBlockEdit from "@/features/block-list/components/palette-block/palette-block-edit";
import GradientBlockEdit from "@/features/block-list/components/gradient-block/gradient-block-edit";
import ColorBlockSmallBoxes from "@/features/block-list/components/color-block/color-block-small-boxes";
import GradientBlockSmall from "@/features/block-list/components/gradient-block/gradient-block-small";
import DroppableLine from "@/components/drag-and-drop/drop-line";
import { useLineDropDisabled } from "@/features/block-list/hooks/use-drop-disabled";
import PaletteBlock from "@/features/block-list/components/palette-block/palette-block";


type ColorBoxParams = {
  blockId: number
};

const Block = ({ blockId }: ColorBoxParams) => {
  const block = useBlock(blockId);
  const isEditing = useIsEditing(blockId);

  switch (block?.kind) {
    case "color":
      return (
        isEditing ? <ColorBlockEdit colorEntity={block} /> : <ColorBlockSmallBoxes colorEntity={block} />
      );

    case "palette":
      return (
        isEditing ? <PaletteBlockEdit paletteEntity={block} /> : <PaletteBlock paletteEntity={block} />
      );

    case "gradient":
      return (
        isEditing ? <GradientBlockEdit gradientEntity={block} /> : <GradientBlockSmall gradientEntity={block} />
      );

    default:
      return null;
  }

};


const ColorList = () => {
  const colorBlocks = useRootBlockIds();
  const lineDropDisabled = useLineDropDisabled(null);

  return (
    <>
      {colorBlocks.length === 0 ? <EmptyClipboardPage /> :
        <DragDropProvider onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex-1 overflow-y-scroll flex flex-col px-1  ">
            <DroppableLine id={"drop:start"} blockId={-1} key='drop:start' palette={null} disabled={lineDropDisabled} />
            {colorBlocks.map((blockId) =>

              <React.Fragment key={blockId}>
                <Block blockId={blockId} />
                <DroppableLine id={`drop:${blockId}`} blockId={blockId} palette={null} disabled={lineDropDisabled} />
              </React.Fragment>
            )}
          </div>
        </DragDropProvider>
      }
    </>
  );
};

export default ColorList;
