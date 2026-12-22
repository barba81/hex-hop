import ColorBlockEdit from "@/features/_deprecated/block-list/components/color-block/color-block-edit";
import GradientBlockSmall from "@/features/_deprecated/block-list/components/gradient-block/gradient-block-small";
import ColorBlockSmallBoxes from "@/features/_deprecated/block-list/components/color-block/color-block-small-boxes";
import { useIsEditing } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import { useBlock } from "@/stores/blocks-store";

type ColorBoxParams = {
    blockId: number
};

const InnerBlock = ({ blockId }: ColorBoxParams) => {
    const block = useBlock(blockId);
    const isEditing = useIsEditing(blockId);

    
    switch (block?.kind) {
        case "color":
            return (
                isEditing ? <ColorBlockEdit key={block.blockId} colorEntity={block} /> : <ColorBlockSmallBoxes colorEntity={block} />
            );

        case "gradient":
            return (
                <GradientBlockSmall 
                    gradientEntity={block}
                />
            );

        default:
            return null;
    }

};

export default InnerBlock;
