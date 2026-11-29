import GradientIcon from "@/components/icons/gradient-icon";
import { Palette, TriangleAlert, TvMinimal } from "lucide-react";
import { NavLink } from "react-router";
import { gradientsEnabled } from "@/config/constants";
import { SettingsRedoUndo } from "@/features/settings/components/settings-redo-undo";


export const SettingsNavigator = () => {
  return (
    <div className="flex w-full dark:bg-zinc-900 px-1 py-1 h-8 gap-2">
      <NavLink
        to="/settings/color-block"
         className={({ isActive }) =>
          `flex p-1.5 rounded-md gap-1.5 text-sm items-center cursor-pointer   ${isActive ? "bg-accent" : ""
          }`
        }
      >
        <TvMinimal size={15} />
        Color
      </NavLink>

      {/* Hidden in the MVP (spec 0001, AC-16). */}
      {gradientsEnabled ? (
        <NavLink
          to="/settings/gradient-block"
          className={({ isActive }) =>
            `flex p-1.5 rounded-md gap-1.5 text-sm items-center cursor-pointer   ${isActive ? "bg-accent" : ""
            }`
          }
        >
          <GradientIcon size={15} />
          Gradient
        </NavLink>
      ) : null}

      <NavLink
        to="/settings/palette-block"
        className={({ isActive }) =>
          `flex p-1.5 rounded-md gap-1.5 text-sm items-center cursor-pointer   ${isActive ? "bg-accent" : ""
          }`
        }
      >
        <Palette size={15} />
        Palette
      </NavLink>

      <NavLink
        to="/settings/danger-settings"
        className={({ isActive }) =>
          `flex p-1.5 rounded-md gap-1.5 text-sm items-center cursor-pointer text-destructive hover:bg-destructive/20  ${isActive ? "bg-destructive/20" : ""
          }`
        }
      >
        <TriangleAlert size={15} />
        Danger
      </NavLink>

      <div className="ml-auto">
        <SettingsRedoUndo />
      </div>
    </div>
  );
};

export default SettingsNavigator;