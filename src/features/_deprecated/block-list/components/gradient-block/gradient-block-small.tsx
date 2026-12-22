import type { GradientEntity } from "@/types/gradient";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@/components/ui/context-menu";
import { Copy, Pen, Trash2 } from "lucide-react";
import { gradientToCssString } from "@/lib/gradient-to-css-string";
import { BaseDraggableOutlineBlock } from "@/components/drag-and-drop/base-outline-dnd-block";
import { useBlockDropDisabled } from "@/features/_deprecated/block-list/hooks/use-drop-disabled";

type GradientBoxParams = {
    gradientEntity: GradientEntity 
};

export const GradientBlockSmall = ({ gradientEntity: gradientEntity }: GradientBoxParams) => {

    const gradientBackground = gradientToCssString(gradientEntity);
    const dropDisabled = useBlockDropDisabled(gradientEntity);

    return (
        <ContextMenu>
            <ContextMenuTrigger>
                <BaseDraggableOutlineBlock block={gradientEntity} dropDisabled={dropDisabled}>
                    <div className="w-full flex justify-between overflow-hidden bg-background">
                        <div className="w-9 bg-checkerboard">
                            <div
                                className="w-full h-full"
                                style={{
                                    backgroundImage: gradientBackground,
                                }}
                            />
                        </div>

                        <div className="p-0.5 flex-1 flex flex-row justify-between pr-2">
                            <div className="flex" />

                            <div className="flex gap-2 h-full items-center">
                                {gradientEntity.name}
                            </div>
                        </div>
                    </div>
                </BaseDraggableOutlineBlock>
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

                <ContextMenuItem
                    variant="destructive"
                    className="gap-2"
                   
                >
                    <Trash2 className="size-4" />
                    Delete
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    );
};
export default GradientBlockSmall;