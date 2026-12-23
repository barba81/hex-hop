import type { ColorCopyFormula } from "@/config/color-copy-formulas";
import { useActiveCopyFormula } from "@/stores/settings-store";
import { Edit2, FormInput, Trash2 } from "lucide-react";
import { deleteFormula } from "@/features/_deprecated/settings/actions/delete-formula";

const ColorFormulaTitle = ({ copyFormula }: { copyFormula: ColorCopyFormula }) => {
  return (
    <div className="flex h-7 w-full items-center justify-between border-b-2 border-black bg-background px-2">
      <div className="flex items-center gap-2">{copyFormula.formulaName}</div>
      <div className="flex gap-2">
        <Edit2 size={18} />
        <Trash2 size={18} onClick={() => void deleteFormula(copyFormula.id)} />
      </div>
    </div>
  );
};

const ColorFormulaInputList = () => {
  return (
    <div className="h-full w-[30%] border-l-2 border-black bg-stone-900">
      <div>RGB</div>
      <div>HSL</div>
      <div>OAKLAB</div>
    </div>
  );
};

const ColorFormula = ({ copyFormula }: { copyFormula: ColorCopyFormula }) => {
  return (
    <div className="h-full w-[70%]">
      <div className="h-[80%] w-full bg-stone-800">{copyFormula.formula}</div>
      <div className="h-[20%] w-full border-t-2 border-black bg-stone-900">
        <div className="h-5 w-5"></div>
      </div>
    </div>
  );
};

const EmpytColorFormula = () => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center overflow-hidden rounded-md border border-black">
      <FormInput size={50} />
      <div>Select one color formula</div>
    </div>
  );
};

export const ColorFormulaCreator = () => {
  const copyBlock = useActiveCopyFormula() ?? undefined;

  return (
    <>
      {copyBlock == undefined && <EmpytColorFormula />}
      {copyBlock !== undefined && (
        <div className="flex flex-1 flex-col overflow-hidden rounded-md border border-black">
          <ColorFormulaTitle copyFormula={copyBlock} />
          <div className="flex min-h-0 flex-1">
            <ColorFormula copyFormula={copyBlock} />
            <ColorFormulaInputList />
          </div>
        </div>
      )}
    </>
  );
};
