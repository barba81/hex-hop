import { useEffect } from "react";
import { platform } from "@tauri-apps/plugin-os";

const isMac = platform() === "macos";

type UndoRedoShortcutsOptions = {
  undo: () => unknown;
  redo: () => unknown;
  /** Turns the shortcuts off, for example while the color editor is open. */
  enabled: boolean;
};

/** True when the key press happens while you type, so the field keeps its own undo. */
const isTextTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

/**
 * Ctrl+Z undoes and Ctrl+Shift+Z redoes (Cmd on macOS) on the current screen.
 * Each screen passes its own history, so a shortcut never reaches another screen's steps.
 */
export const useUndoRedoShortcuts = ({ undo, redo, enabled }: UndoRedoShortcutsOptions) => {
  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const modifier = isMac ? event.metaKey : event.ctrlKey;
      const otherModifier = isMac ? event.ctrlKey : event.metaKey;
      if (!modifier || otherModifier || event.altKey) return;
      // `key` follows the keyboard layout, so this works on QWERTZ layouts too.
      if (event.key.toLowerCase() !== "z") return;
      if (isTextTarget(event.target)) return;

      event.preventDefault();
      if (event.shiftKey) void redo();
      else void undo();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo, enabled]);
};
