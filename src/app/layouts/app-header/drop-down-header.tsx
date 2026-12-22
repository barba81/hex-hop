import type { ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Clipboard,
  Import,
  Palette,
  Settings,
} from "lucide-react";

import { setView, useView, type View } from "@/stores/view-store";

import GradientIcon from "@/components/icons/gradient-icon";
import { Button } from "@/components/ui/button";
import { gradientsEnabled } from "@/config/constants";

const size = 15;

const ICON_MAP: Partial<Record<View, { icon: ReactNode; label: string; shortLabel: string }>> = {
  clipboard: {
    icon: (
      <Clipboard
        size={size}
        strokeWidth={2.5}
        className="dark:text-gray-300"
      />
    ),
    label: "Color List",
    shortLabel: "Clipboard",
  },

  gradient: {
    icon: (
      <GradientIcon
        size={size}
        strokeWidth={2.5}
        className="dark:text-gray-300"
      />
    ),
    label: "Gradient",
    shortLabel: "Gradient",
  },

  palette: {
    icon: (
      <Palette
        size={size}
        strokeWidth={2.5}
        className="dark:text-gray-300"
      />
    ),
    label: "Palette",
    shortLabel: "Palette",
  },

  settings: {
    icon: (
      <Settings
        size={size}
        strokeWidth={2.5}
        className="dark:text-gray-300"
      />
    ),
    label: "Settings",
    shortLabel: "Settings",
  },
  "import-export": {
    icon: (
      <Import
        size={size}
        strokeWidth={2.5}
        className="dark:text-gray-300"
      />
    ),
    label: "Export",
    shortLabel: "Export",
  },
};

const DropDownHeader = () => {
  const activePage = ICON_MAP[useView()];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={
        <Button  variant='outline'>
          {activePage?.icon || <Clipboard />}
          {activePage?.shortLabel || "Color List"}
        </Button>
      } />

      <DropdownMenuContent className="w-auto">
        <DropdownMenuGroup>
          {(Object.entries(ICON_MAP) as [View, NonNullable<(typeof ICON_MAP)[View]>][])
            // The gradient screen is hidden in the MVP (spec 0001, AC-16).
            .filter(([view]) => gradientsEnabled || view !== "gradient")
            .map(([view, { icon, label }]) => (
            <DropdownMenuItem
              key={view}
              onClick={() => setView(view)}
            >
              {icon}
              <span className="text-xs font-medium">
                {label}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default DropDownHeader;