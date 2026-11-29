import { useAppStore } from "@/stores/app-store";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EllipsisVertical, Palette, Trash2 } from "lucide-react";

export const ActionButton = () => {
  const addNewPaletteToClipboard = useAppStore((store) => store.addNewPaletteToClipboard);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={
        <Button size='icon-xs' variant='outline'>
          <EllipsisVertical size={15} />
        </Button>
        }/>

      <DropdownMenuContent className="w-auto">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => {
              addNewPaletteToClipboard([]);
            }
            }
          >
            <Palette />
            <span className="text-xs font-medium">
              Add new palette
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
          >
            <Trash2 />
            <span className="text-xs font-medium">
              Clear All
            </span>
          </DropdownMenuItem>

        </DropdownMenuGroup>

      </DropdownMenuContent>
    </DropdownMenu>
  );
};