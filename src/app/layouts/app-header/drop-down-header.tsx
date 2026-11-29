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

import { useLocation, useNavigate } from "react-router";

import GradientIcon from "@/components/icons/gradient-icon";
import { Button } from "@/components/ui/button";
import { gradientsEnabled } from "@/config/constants";

const size = 15;

const ICON_MAP = {
  "/": {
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

  "/gradient": {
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

  "/palette": {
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

  "/settings": {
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
  "/import-export": {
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
  const navigate = useNavigate();
  const location = useLocation();

  const getActivePath = () => {
    if (location.pathname.startsWith("/settings")) {
      return "/settings";
    }

    return location.pathname;
  };

  const activePath = getActivePath();
  const activePage = ICON_MAP[activePath as keyof typeof ICON_MAP];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={
        <Button className="text-xs gap-1 items-center" variant='outline' size='xs'>
          {activePage?.icon || <Clipboard />}
          {activePage?.shortLabel || "Color List"}
        </Button>
      } />

      <DropdownMenuContent className="w-auto">
        <DropdownMenuGroup>
          {Object.entries(ICON_MAP)
            // The gradient screen is hidden in the MVP (spec 0001, AC-16).
            .filter(([path]) => gradientsEnabled || path !== "/gradient")
            .map(([path, { icon, label }]) => (
            <DropdownMenuItem
              key={path}
              onClick={() => navigate(path)}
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