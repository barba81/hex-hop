import { Redo, Undo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { redoBlockList, undoBlockList, useCanRedo, useCanUndo } from "@/features/block-list/stores/block-list-history";

export const RedoUndo = () => {
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();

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
