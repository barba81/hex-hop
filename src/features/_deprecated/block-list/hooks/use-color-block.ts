import { deleteBlocks } from "@/features/_deprecated/block-list/actions/delete-blocks";
import { startEdit } from "@/features/_deprecated/block-list/actions/edit-color";

export const useColorBlock = () => ({ startEdit, deleteBlocks });
