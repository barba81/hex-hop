import { useIsEditing } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import { useBlock, useRootBlockIds } from "@/stores/blocks-store";
import EmptyClipboardPage from "@/features/_deprecated/block-list/components/empty-clipboard-page";
import ColorBlockEdit from "@/features/_deprecated/block-list/components/color-block/color-block-edit";
import PaletteBlockEdit from "@/features/_deprecated/block-list/components/palette-block/palette-block-edit";
import GradientBlockEdit from "@/features/_deprecated/block-list/components/gradient-block/gradient-block-edit";
import ColorBlockSmallBoxes from "@/features/_deprecated/block-list/components/color-block/color-block-small-boxes";
import GradientBlockSmall from "@/features/_deprecated/block-list/components/gradient-block/gradient-block-small";
import PaletteBlock from "@/features/_deprecated/block-list/components/palette-block/palette-block";

type ColorBoxParams = {
  blockId: number;
};

const Block = ({ blockId }: ColorBoxParams) => {
  const block = useBlock(blockId);
  const isEditing = useIsEditing(blockId);

  switch (block?.kind) {
    case "color":
      return isEditing ? (
        <ColorBlockEdit colorEntity={block} />
      ) : (
        <ColorBlockSmallBoxes colorEntity={block} />
      );

    case "palette":
      return isEditing ? <PaletteBlockEdit paletteEntity={block} /> : <PaletteBlock paletteEntity={block} />;

    case "gradient":
      return isEditing ? (
        <GradientBlockEdit gradientEntity={block} />
      ) : (
        <GradientBlockSmall gradientEntity={block} />
      );

    default:
      return null;
  }
};

const ColorList = () => {
  const colorBlocks = useRootBlockIds();

  if (colorBlocks.length === 0) return <EmptyClipboardPage />;

  return (
    <div className="flex flex-1 flex-col gap-1 overflow-y-scroll p-1">
      {colorBlocks.map((blockId) => (
        <Block key={blockId} blockId={blockId} />
      ))}
    </div>
  );
};

export default ColorList;
