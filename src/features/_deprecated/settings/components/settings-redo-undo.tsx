import { Redo, Undo } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  redoSettings,
  undoSettings,
  useCanRedoSettings,
  useCanUndoSettings,
} from "@/features/_deprecated/settings/stores/settings-history";
import { useUndoRedoShortcuts } from "@/hooks/use-undo-redo-shortcuts";

/** Undo and redo for settings only. They never touch the block list (AC-7). */
export const SettingsRedoUndo = () => {
  const canUndo = useCanUndoSettings();
  const canRedo = useCanRedoSettings();

  useUndoRedoShortcuts({ undo: undoSettings, redo: redoSettings, enabled: true });

  return (
    <div className="flex items-center justify-center gap-1">
      <Button
        size="icon-xs"
        variant="outline"
        disabled={!canUndo}
        onClick={() => void undoSettings()}
        aria-label="Undo"
      >
        <Undo />
      </Button>

      <Button
        size="icon-xs"
        variant="outline"
        disabled={!canRedo}
        onClick={() => void redoSettings()}
        aria-label="Redo"
      >
        <Redo />
      </Button>
    </div>
  );
};
