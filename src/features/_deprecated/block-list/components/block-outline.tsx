import type { ReactNode } from "react";

/** The rounded outline box around one block in the list (was the drag-and-drop block wrapper). */
export const BlockOutline = ({ children }: { children: ReactNode }) => (
  <div className="h-10 rounded-md w-full shrink-0 relative flex flex-row items-stretch outline-1 overflow-hidden">
    {children}
  </div>
);
