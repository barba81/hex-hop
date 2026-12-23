import { Redo, Undo } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  redoBlockList,
  undoBlockList,
  useCanRedo,
  useCanUndo,
} from "@/features/_deprecated/block-list/stores/block-list-history";
import { useEditedBlockId } from "@/features/_deprecated/block-list/stores/block-list-ui-store";
import { useUndoRedoShortcuts } from "@/hooks/use-undo-redo-shortcuts";

export const RedoUndo = () => {
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const editedBlockId = useEditedBlockId();

  useUndoRedoShortcuts({ undo: undoBlockList, redo: redoBlockList, enabled: editedBlockId === null });

  return (
    <div className="flex items-center justify-center gap-1">
      <Button
        size="icon"
        variant="outline"
        disabled={!canUndo}
        onClick={() => void undoBlockList()}
        aria-label="Undo"
      >
        <Undo />
      </Button>

      <Button
        size="icon"
        variant="outline"
        disabled={!canRedo}
        onClick={() => void redoBlockList()}
        aria-label="Redo"
      >
        <Redo />
      </Button>
    </div>
  );
};
