import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ViewSizeButton from "@/app/view-size-button";
import { TooltipProvider } from "@/components/ui/tooltip";

vi.mock("@tauri-apps/api/window", () => import("@/test/mocks/tauri-window"));
vi.mock("@tauri-apps/plugin-positioner", () => import("@/test/mocks/tauri-positioner"));

const renderButton = () =>
  render(
    <TooltipProvider>
      <ViewSizeButton />
    </TooltipProvider>,
  );

describe("ViewSizeButton", () => {
  it("switches its label between quick and big view on each click", async () => {
    const user = userEvent.setup();
    renderButton();

    await user.click(screen.getByRole("button", { name: "Open big view" }));
    expect(await screen.findByRole("button", { name: "Back to quick view" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Back to quick view" }));
    expect(await screen.findByRole("button", { name: "Open big view" })).toBeInTheDocument();
  });
});
