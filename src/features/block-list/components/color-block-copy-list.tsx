import type { ColorCopyFormula } from "@/config/color-copy-formulas"
import { useEnabledCopyFormulas } from "@/stores/settings-store"
import type { ColorEntity } from "@/types/color"


interface ColorBlockCopyProps {
    colorEntity: ColorEntity,
    copyBlock: ColorCopyFormula,
}

const ColorCopyBlock = ({ colorEntity: _colorEntity, copyBlock }: ColorBlockCopyProps) => {
    return (
        <div className="cursor-pointer">
            { copyBlock.iconId != null ? (
                <div className="w-4">
                    {/* <Icon size={20} /> */}
                </div>
            ) : (
                <div className="text-xs">{
                    copyBlock.formulaName
                }
                </div>
            )}
        </div>
    );
};

interface ColorBlockCopyListProps {
    colorEntity: ColorEntity
}


export const ColorBlockCopyList = (param: ColorBlockCopyListProps) => {
    const copyList = useEnabledCopyFormulas();

    return <div className="flex items-start flex-wrap  gap-1 w-30 px-1">
        {copyList.map((copyBlock) => {
            return <ColorCopyBlock key={copyBlock.id} colorEntity={param.colorEntity} copyBlock={copyBlock} />
        })}
    </div>

}