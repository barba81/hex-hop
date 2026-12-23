import type { ReactNode } from "react";

/** The rounded outline box around one block in the list (was the drag-and-drop block wrapper). */
export const BlockOutline = ({ children }: { children: ReactNode }) => (
  <div className="relative flex h-10 w-full shrink-0 flex-row items-stretch overflow-hidden rounded-md outline-1">
    {children}
  </div>
);
