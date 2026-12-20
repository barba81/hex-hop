import { useDroppable } from "@dnd-kit/react";
import { distanceDetector } from "@/components/drag-and-drop/distance-detector";
import type { DraggableData } from "@/types/drag-and-drop";

const DroppableLine = ({
  id,
  blockId,
  palette,
  disabled = false,
}: {
  blockId: number;
  id: string;
  palette: string | null;
  /** The screen decides which drops are allowed and passes the answer in. */
  disabled?: boolean;
}) => {
  const { isDropTarget, ref } = useDroppable<DraggableData>({

    id,
    collisionDetector: distanceDetector,
    disabled,
    data: {
      blockId,
      kind: "droppable",
      palette,
    },
  });

  return (
    <div
      ref={ref}
      className="relative h-1 w-full shrink-0"
    >
      {isDropTarget ? <>
          <div className="absolute left-0 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary" />
          <div className="absolute left-0 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary" />

          <div className="h-1 w-full rounded-full bg-primary" />
        </> : null}
    </div>
  );
};

export default DroppableLine;