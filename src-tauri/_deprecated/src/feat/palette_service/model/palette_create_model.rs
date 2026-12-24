use serde::{Deserialize, Serialize};

use crate::feat::block_service::model::block_update_model::ReorderBlockUpdateModel;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PaletteCreateModel {
    pub id: String,
    pub name: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PaletteCreateRequest {
    /// Generated on the client with nanoid, like color ids.
    pub id: String,
    pub name: String,
    pub block_ids: Vec<i64>,
    #[serde(default)]
    pub orders: Vec<ReorderBlockUpdateModel>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PaletteUpdateRequest {
    pub id: String,
    pub name: String,
    pub block_id: i64,
    #[serde(default)]
    pub block_order: Option<i64>,
    #[serde(default)]
    pub parent_palette_id: Option<String>,
}
