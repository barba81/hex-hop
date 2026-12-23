import { beforeEach, describe, expect, it, vi } from "vitest";
import type * as FakePositioner from "@/test/mocks/tauri-positioner";
import type * as FakeWindow from "@/test/mocks/tauri-window";

vi.mock("@tauri-apps/api/window", () => import("@/test/mocks/tauri-window"));
vi.mock("@tauri-apps/plugin-positioner", () => import("@/test/mocks/tauri-positioner"));

type FakeWindowModule = typeof FakeWindow;
type FakePositionerModule = typeof FakePositioner;

const lastCallOrder = (spy: { mock: { invocationCallOrder: number[] } }) =>
  spy.mock.invocationCallOrder[spy.mock.invocationCallOrder.length - 1];


const load = async () => {
  vi.resetModules();
  const store = await import("@/stores/view-store");
  // Import the fakes through the mocked paths, so the test sees the same copy as the store.
  const { fakeWindow, fakeWindowState } =
    (await import("@tauri-apps/api/window")) as unknown as FakeWindowModule;
  const { moveWindow, Position } =
    (await import("@tauri-apps/plugin-positioner")) as unknown as FakePositionerModule;
  return { ...store, fakeWindow, fakeWindowState, moveWindow, Position };
};

type Loaded = Awaited<ReturnType<typeof load>>;
let t: Loaded;

beforeEach(async () => {
  t = await load();
});

describe("view store: starting state", () => {
  it("starts on the quick view", () => {
    expect(t.useViewStore.getState().view).toBe("quick");
  });
});

describe("openBigView", () => {
  it("the first time: opens the color list, resizable, default size, centered", async () => {
    await t.openBigView();

    expect(t.useViewStore.getState().view).toBe("clipboard");
    expect(t.fakeWindow.setResizable).toHaveBeenCalledWith(true);
    expect(t.fakeWindow.setMinSize).toHaveBeenCalledWith(
      expect.objectContaining({ width: 700, height: 500 }),
    );
    expect(t.fakeWindow.setSize).toHaveBeenCalledWith(expect.objectContaining({ width: 1000, height: 700 }));
    expect(t.fakeWindow.center).toHaveBeenCalledOnce();
  });

  it("never maximizes the window", async () => {
    await t.openBigView();

    expect(t.fakeWindow.toggleMaximize).not.toHaveBeenCalled();
  });

  it("opens the view you ask for", async () => {
    await t.openBigView("settings");

    expect(t.useViewStore.getState().view).toBe("settings");
  });
});

describe("openQuickView", () => {
  it("goes back to the quick view: 350×550, not resizable, top right", async () => {
    await t.openBigView();
    await t.openQuickView();

    expect(t.useViewStore.getState().view).toBe("quick");
    expect(t.fakeWindow.setMinSize).toHaveBeenLastCalledWith(null);
    expect(t.fakeWindow.setSize).toHaveBeenLastCalledWith(
      expect.objectContaining({ width: 350, height: 550 }),
    );
    expect(t.fakeWindow.setResizable).toHaveBeenLastCalledWith(false);
    expect(t.moveWindow).toHaveBeenCalledWith(t.Position.TopRight);
  });

  it("makes the window fixed only after it is small, so the resize isn't blocked", async () => {
    await t.openBigView();
    await t.openQuickView();

    expect(lastCallOrder(t.fakeWindow.setSize)).toBeLessThan(lastCallOrder(t.fakeWindow.setResizable));
  });

  it("un-maximizes first if the user maximized the big window", async () => {
    await t.openBigView();
    t.fakeWindowState.maximized = true;
    await t.openQuickView();

    expect(t.fakeWindow.unmaximize).toHaveBeenCalledOnce();
    // Saved after un-maximizing, so the normal size is remembered, not the maximized one.
    expect(t.fakeWindow.unmaximize.mock.invocationCallOrder[0]).toBeLessThan(
      t.fakeWindow.innerSize.mock.invocationCallOrder[0],
    );
  });
});

describe("going big again", () => {
  it("reopens at the size and position you left it, not centered", async () => {
    await t.openBigView();
    t.fakeWindowState.size = { type: "Physical", width: 1300, height: 900 };
    t.fakeWindowState.position = { type: "Physical", x: 100, y: 200 };
    await t.openQuickView();
    t.fakeWindow.center.mockClear();

    await t.openBigView();

    expect(t.fakeWindow.setSize).toHaveBeenLastCalledWith({ type: "Physical", width: 1300, height: 900 });
    expect(t.fakeWindow.setPosition).toHaveBeenLastCalledWith({ type: "Physical", x: 100, y: 200 });
    expect(t.fakeWindow.center).not.toHaveBeenCalled();
  });

  it("reopens the last big view you used", async () => {
    await t.openBigView("settings");
    await t.openQuickView();
    await t.openBigView();

    expect(t.useViewStore.getState().view).toBe("settings");
  });

  it("doesn't count the dev components gallery as a big view to come back to", async () => {
    await t.openBigView("settings");
    t.setView("components");
    await t.openQuickView();
    await t.openBigView();

    expect(t.useViewStore.getState().view).toBe("settings");
  });
});

describe("toggleBigView", () => {
  it("goes quick → big → quick", async () => {
    await t.toggleBigView();
    expect(t.useViewStore.getState().view).toBe("clipboard");

    await t.toggleBigView();
    expect(t.useViewStore.getState().view).toBe("quick");
  });
});
