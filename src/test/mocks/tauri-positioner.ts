import { vi } from "vitest";

export const Position = { TopRight: "TopRight" } as const;

export const moveWindow = vi.fn(async (_position: string) => {});
