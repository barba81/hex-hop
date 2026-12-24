use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ColorCopyFormulaModel {
    pub id: String,
    pub formula: String,
    pub formula_order: i64,
    pub formula_name: String,
    pub enabled: bool,
    pub icon_id: Option<i64>,
}
