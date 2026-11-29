import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { vi } from "vitest";

type Args = Record<string, unknown>;
type Handler = (args: Args) => unknown;

export type Backend = {
  /** Every call that succeeded, in order. Failed calls are left out. */
  calls: { cmd: string; args: Args }[];
  /** The args of each successful call to `cmd`, in order. */
  argsOf: (cmd: string) => Args[];
  /** Makes every call to `cmd` throw, like a backend error, until `recover(cmd)`. */
  fail: (cmd: string) => void;
  recover: (cmd: string) => void;
};

/**
 * Stands in for the Rust backend. Each handler gets the `invoke` args and returns what the
 * command would. A command with no handler throws, so a test notices calls it did not expect.
 */
export const mockBackend = (handlers: Record<string, Handler>): Backend => {
  const calls: Backend["calls"] = [];
  const failing = new Set<string>();

  mockIPC((cmd, payload) => {
    const args = (payload ?? {}) as Args;
    if (failing.has(cmd)) throw new Error(`${cmd} failed`);
    const handler = handlers[cmd];
    if (!handler) throw new Error(`unexpected command ${cmd}`);
    const result = handler(args);
    calls.push({ cmd, args });
    return result;
  });

  return {
    calls,
    argsOf: (cmd) => calls.filter((call) => call.cmd === cmd).map((call) => call.args),
    fail: (cmd) => void failing.add(cmd),
    recover: (cmd) => void failing.delete(cmd),
  };
};

/**
 * Loads fresh copies of the block list modules, so each test starts with an empty undo history,
 * an empty write queue and an empty store. Call it before `mockBackend`, since it sets up `window`.
 */
export const loadBlockList = async () => {
  vi.resetModules();
  vi.stubGlobal("window", globalThis);
  // Failed actions log on purpose; keep the test output clean.
  vi.spyOn(console, "error").mockImplementation(() => {});

  const history = await import("@/features/block-list/stores/block-list-history");

  return {
    blocks: await import("@/stores/blocks-store"),
    ui: await import("@/features/block-list/stores/block-list-ui-store"),
    history,
    toast: (await import("sonner")).toast,
    /** Resolves once every write, undo and redo queued so far has finished. */
    settle: () => history.runBlockListAction("wait for the queue", async () => {}),
  };
};

export type BlockList = Awaited<ReturnType<typeof loadBlockList>>;

export const resetHarness = () => {
  clearMocks();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
};
