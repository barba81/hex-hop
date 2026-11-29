import { Redo, Undo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { redoBlockList, undoBlockList, useCanRedo, useCanUndo } from "@/features/block-list/stores/block-list-history";
import { useEditedBlockId } from "@/features/block-list/stores/block-list-ui-store";
import { useUndoRedoShortcuts } from "@/hooks/use-undo-redo-shortcuts";

export const RedoUndo = () => {
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  const editedBlockId = useEditedBlockId();

  // Off while the color editor is open, so one edit session stays one step (AC-14).
  useUndoRedoShortcuts({ undo: undoBlockList, redo: redoBlockList, enabled: editedBlockId === null });

  return (
    <div className="flex gap-1 items-center justify-center">
      <Button size="icon-xs" variant="outline" disabled={!canUndo} onClick={() => undoBlockList()} aria-label="Undo">
        <Undo />
      </Button>

      <Button size="icon-xs" variant="outline" disabled={!canRedo} onClick={() => redoBlockList()} aria-label="Redo">
        <Redo />
      </Button>
    </div>
  );
};
