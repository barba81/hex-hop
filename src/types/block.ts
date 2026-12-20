import { ColorEntity } from "@/types/color";
import { GradientEntity } from "@/types/gradient";


export type BlockEntity = (PaletteEntity | ColorEntity | GradientEntity);


export type PaletteEntitySummary = {
    kind: "palette",
    id: string;
    blockId:number;
    blockOrder: number;
    name: string;
}

export type PaletteEntity =  {
    blocks: (ColorEntity | GradientEntity)[] | null;
} & PaletteEntitySummary;

export const  toPaletteSummary = (entity: PaletteEntity): PaletteEntitySummary => {
  const { blocks, ...summary } = entity;
  return summary;
}

