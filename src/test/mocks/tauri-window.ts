import { vi } from "vitest";

/**
 * Stand-in for "@tauri-apps/api/window" in tests. There is no real window in Node, so each method
 * is a spy that records its calls. Use it with:
 *   vi.mock("@tauri-apps/api/window", () => import("@/test/mocks/tauri-window"));
 */

export class LogicalSize {
  readonly type = "Logical";
  constructor(
    readonly width: number,
    readonly height: number,
  ) {}
}

/** What the fake window reports back. Tests change it to set up a situation. */
export const fakeWindowState = {
  maximized: false,
  size: { type: "Physical", width: 1200, height: 800 },
  position: { type: "Physical", x: 40, y: 60 },
};

export const fakeWindow = {
  setResizable: vi.fn(async (_resizable: boolean) => {}),
  setMinSize: vi.fn(async (_size: LogicalSize | null) => {}),
  setSize: vi.fn(async (_size: unknown) => {}),
  setPosition: vi.fn(async (_position: unknown) => {}),
  center: vi.fn(async () => {}),
  toggleMaximize: vi.fn(async () => {}),
  isMaximized: vi.fn(async () => fakeWindowState.maximized),
  unmaximize: vi.fn(async () => {
    fakeWindowState.maximized = false;
  }),
  innerSize: vi.fn(async () => ({ ...fakeWindowState.size })),
  outerPosition: vi.fn(async () => ({ ...fakeWindowState.position })),
};

export const getCurrentWindow = () => fakeWindow;
