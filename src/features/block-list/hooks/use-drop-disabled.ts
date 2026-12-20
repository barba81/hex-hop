import { useSourceDnd } from "@/features/block-list/stores/block-list-ui-store";
import { isBlockDropDisabled, isLineDropDisabled } from "@/features/block-list/utils/drag-and-drop";
import type { BlockEntity } from "@/types/block";

/** Whether the block being dragged right now may not drop onto `block`. */
export const useBlockDropDisabled = (block: BlockEntity) => isBlockDropDisabled(useSourceDnd(), block);

/** Whether the block being dragged right now may not drop on a line in `palette` (`null` is the top level list). */
export const useLineDropDisabled = (palette: string | null) => isLineDropDisabled(useSourceDnd(), palette);
