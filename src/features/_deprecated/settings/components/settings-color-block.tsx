import { useActiveCopyFormula, useCopyFormulas } from "@/stores/settings-store";
import type { ColorCopyFormula } from "@/config/color-copy-formulas";
import { ChevronDown, ChevronUp, Eye, EyeClosed, Plus } from "lucide-react";
import { ColorFormulaCreator } from "@/features/_deprecated/settings/components/color-formula-creator";
import { DynamicIconMapper } from "@/components/_deprecated/icons/icon-mapper";
import { createFormula } from "@/features/_deprecated/settings/actions/create-formula";
import { setActiveFormula } from "@/features/_deprecated/settings/actions/set-active-formula";
import { toggleFormulaVisibility } from "@/features/_deprecated/settings/actions/update-formula";
import { defaultInputColor } from "@/config/constants";
import { Button } from "@/components/ui/button";

const ColorBlockPreview = () => {
  const backgroundCss = defaultInputColor;

  return (
    <div className="relative flex h-10 w-full shrink-0 flex-row items-stretch overflow-hidden rounded-md outline-1">
      <div className={`flex w-full justify-between overflow-hidden bg-background`}>
        <div className={`bg-checkerboard w-10`}>
          <div
            className="h-full w-full"
            style={{
              backgroundColor: backgroundCss,
            }}
          />
        </div>
        <div className="flex flex-1 flex-row justify-between p-0.5 pr-2">
          <div className="flex">To be added</div>
          <div className="flex h-full items-center gap-2 text-sm">Color Block Preview</div>
        </div>
      </div>
    </div>
  );
};

export const ColorFormatBlock = ({ copyBlock }: { copyBlock: ColorCopyFormula }) => {
  const colorCopyFormulaActiveId = useActiveCopyFormula()?.id;

  return (
    <div
      onClick={() => void setActiveFormula(copyBlock.id)}

      className={`relative flex h-7 w-full shrink-0 flex-row items-stretch overflow-hidden rounded-md outline-2 ${!copyBlock.enabled && "opacity-50"} ${colorCopyFormulaActiveId === copyBlock.id && "outline-2 outline-primary"}`}
    >
      <div className={`flex w-full justify-between overflow-hidden bg-background`}>
        <div className="flex flex-1 flex-row justify-between px-1">
          <div className="flex w-4 items-center gap-1">
            {copyBlock.iconId !== null && copyBlock.iconId !== undefined && (
              <DynamicIconMapper iconId={copyBlock.iconId} />
            )}
            {copyBlock.formulaName}
          </div>
          <div className="flex h-full items-center gap-2 text-sm">{copyBlock.formula}</div>

          <div className="flex items-center justify-center gap-1">
            <div
              className="cursor-pointer rounded-md border p-0.5 hover:border-primary hover:bg-secondary"
              onClick={(event) => {
                // The row's own click picks the formula; showing or hiding shouldn't.
                event.stopPropagation();
                void toggleFormulaVisibility(copyBlock.id);
              }}
            >
              {copyBlock.enabled ? <Eye size={18} /> : <EyeClosed size={18} />}
            </div>

            <div
              className="cursor-pointer rounded-md border hover:border-primary hover:bg-secondary"
              onClick={() => {}}
            >
              <ChevronUp size={20} />
            </div>
            <div
              className="cursor-pointer rounded-md border hover:border-primary hover:bg-secondary"
              onClick={() => {}}
            >
              <ChevronDown size={20} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ColorFormatHeader = () => {
  return (
    <div className="flex w-full items-center justify-between border-b-3 p-1">
      <div className="text-sm">Color format formulas</div>
      <Button variant="outline" size="icon-sm" onClick={() => void createFormula()}>
        <Plus />
      </Button>
    </div>
  );
};

export const ColorFormat = () => {
  const copyList = useCopyFormulas();
  return (
    <div className="rounded-md bg-accent px-1">
      <ColorFormatHeader />
      <div className="flex h-40 flex-col gap-1.5 overflow-x-scroll px-1 pt-2">
        {copyList.map((copyBlock) => {
          return <ColorFormatBlock key={copyBlock.id} copyBlock={copyBlock} />;
        })}
      </div>
    </div>
  );
};

export const SettingsColorBlock = () => {
  return (
    <div className="flex h-full flex-col gap-1 overflow-auto p-1">
      <ColorBlockPreview />
      <ColorFormat />
      <ColorFormulaCreator />
    </div>
  );
};
