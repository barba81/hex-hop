import type { DragEndEvent, DragStartEvent } from "@dnd-kit/react";
import { rootBlockId } from "@/config/constants";
import { moveToPalette, reorderBlock } from "@/features/_deprecated/block-list/actions/move-block";
import { setSourceDnd } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import type { Placement } from "@/features/_deprecated/block-list/utils/block-order";
import { useBlocksStore } from "@/stores/blocks-store";
import type { BlockEntity } from "@/types/block";
import type { DraggableData } from "@/types/drag-and-drop";

/* ------------------------------ drop rules ------------------------------ */
// Only colors go into a palette. Palettes are only reordered in the top level list.

/** True when `source` must not drop on the line at `linePalette` (a palette `id`, or `null` for the top level list). */
export const isLineDropDisabled = (source: DraggableData | null, linePalette: string | null) =>
  source?.kind === "palette" && linePalette !== null;

/** True when `source` must not drop onto `target`. */
export const isBlockDropDisabled = (source: DraggableData | null, target: BlockEntity) => {
  if (!source || source.blockId === target.blockId) return true;
  if (source.kind === "palette") return true;
  // Dropping a color on a color (make a palette) waits on the create_palette order fix in spec 0001.
  if (target.kind !== "palette") return true;
  // A color already in this palette has nowhere to go.
  return target.id === source.palette;
};

/* ------------------------------ handlers ------------------------------ */

export const handleDragStart = (event: DragStartEvent) => {
  setSourceDnd((event.operation.source?.data as DraggableData | undefined) ?? null);
};

export const handleDragEnd = (event: DragEndEvent) => {
  setSourceDnd(null);

  const { operation, canceled } = event;
  if (canceled || !operation.source || !operation.target) return;

  const source = operation.source.data as DraggableData;
  const target = operation.target.data as DraggableData;
  if (source.blockId === target.blockId) return;

  const dragged = useBlocksStore.getState().blocksById[source.blockId];
  if (!dragged) return;

  if (target.kind === "droppable") {
    dropOnLine(dragged, target);
  } else if (target.kind === "palette" && dragged.kind === "color" && target.palette !== source.palette) {
    // Onto a closed or open palette block: the color goes to the end of that palette.
    void moveToPalette(dragged.blockId, target.palette ?? rootBlockId, "end");
  }
};

/** A drop line sits after the block in `target.blockId`; `-1` is the line at the top of the list. */
const dropOnLine = (dragged: BlockEntity, target: DraggableData) => {
  if (dragged.kind === "palette" && target.palette !== null) return;

  const toParentKey = target.palette ?? rootBlockId;
  const placement: Placement = target.blockId === -1 ? "start" : { after: target.blockId };
  const fromParentKey = dragged.kind === "palette" ? rootBlockId : (dragged.parentPaletteId ?? rootBlockId);

  if (fromParentKey === toParentKey) {
    void reorderBlock(dragged.blockId, placement);
  } else if (dragged.kind === "color") {
    void moveToPalette(dragged.blockId, toParentKey, placement);
  }
};
