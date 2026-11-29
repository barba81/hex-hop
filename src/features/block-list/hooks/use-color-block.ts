import { deleteBlocks } from "@/features/block-list/actions/delete-blocks";
import { startEdit } from "@/features/block-list/actions/edit-color";

export const useColorBlock = () => ({ startEdit, deleteBlocks });
