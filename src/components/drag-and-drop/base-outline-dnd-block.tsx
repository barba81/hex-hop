import { useDraggable, useDroppable } from "@dnd-kit/react";
import type { PaletteEntity } from "@/types/block";
import type { ColorEntity } from "@/types/color";
import type { GradientEntity } from "@/types/gradient";
import type { ReactNode } from "react";
import type { DraggableData } from "@/types/drag-and-drop";
import { distanceDetector } from "@/components/drag-and-drop/distance-detector";
import { DragDots } from "@/components/drag-and-drop/drag-dots";


type BaseOutlineBlockParams = {
    block: GradientEntity | ColorEntity | PaletteEntity,
    /** The screen decides which drops are allowed and passes the answer in. */
    dropDisabled?: boolean,
    children: ReactNode;
};

export const BaseDraggableOutlineBlock = ({ block, dropDisabled = false, children }: BaseOutlineBlockParams) => {
    const data: DraggableData = {
        blockId: block.blockId,
        kind: block.kind === 'palette' ? 'palette' : "block",
        palette: block.kind === 'palette' ? block.id : (block.parentPaletteId ?? null)
    };

    const { ref: dragRef, handleRef } = useDraggable<DraggableData>({
        id: `drag:${block.blockId}`,
        data,
    });

    const { isDropTarget, ref: dropRef } = useDroppable<DraggableData>({
        id: `darg:${block.blockId}`,
        collisionDetector: distanceDetector,
        disabled: dropDisabled,
        data,
    });

    const setCombinedRef = (node: HTMLDivElement | null) => { dragRef(node); dropRef(node); };

    return <div ref={setCombinedRef}
        className={`${isDropTarget   && 'outline-1 outline-blue-500'} h-10 rounded-md w-full shrink-0 relative flex flex-row items-stretch outline-1 overflow-hidden`}
    >
        <div ref={handleRef} className={`flex items-center justify-center shrink-0 cursor-pointer bg-background`}>
            <DragDots />
        </div>

        {children}
    </div>
}

type BaseOutlineBlockEmptyParams = {
    children: ReactNode;
};
export const BaseOutlineBlock = ({ children }: BaseOutlineBlockEmptyParams) => {
    return <div
        className={`h-10 rounded-md w-full shrink-0 relative flex flex-row items-stretch outline-1 overflow-hidden`}
    >
        <div className={`flex items-center justify-center shrink-0 cursor-pointer bg-background`}>
            <DragDots />
        </div>
        {children}
    </div>
}
