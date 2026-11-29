use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BlockUpdateModel {
    pub block_id: i64,
    pub block_order: i64,
    pub parent_palette_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReorderBlockUpdateModel {
    pub block_id: i64,
    pub block_order: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BlockMoveModel {
    pub block_id: i64,
    pub parent_palette_id: Option<String>,
}

/// One structural change to the block lists. `apply_block_changes` runs it in a
/// single transaction, in this order: restore, moves, orders, soft delete.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BlockChangesModel {
    #[serde(default)]
    pub restore: Vec<i64>,
    #[serde(default)]
    pub moves: Vec<BlockMoveModel>,
    #[serde(default)]
    pub orders: Vec<ReorderBlockUpdateModel>,
    #[serde(default)]
    pub soft_delete: Vec<i64>,
}
