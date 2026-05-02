use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{DateTime, Utc};
use sqlx::FromRow;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Whiteboard {
    pub id: Uuid,
    pub title: String,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "createdBy")]
    pub created_by: Uuid,
    #[serde(rename = "createdAt")]
    pub created_at: DateTime<Utc>,
    #[serde(rename = "updatedAt")]
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct WhiteboardElement {
    pub id: Uuid,
    #[serde(rename = "whiteboardId")]
    pub whiteboard_id: Uuid,
    #[serde(rename = "elementType")]
    #[sqlx(try_from = "i32")]
    pub element_type: ElementType,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    pub data: serde_json::Value,
    #[serde(rename = "zIndex")]
    pub z_index: i32,
    #[serde(rename = "createdAt")]
    pub created_at: DateTime<Utc>,
    #[serde(rename = "updatedAt")]
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "PascalCase")]
pub enum ElementType {
    Rectangle = 0,
    Circle = 1,
    Line = 2,
    Text = 3,
    Image = 4,
    Arrow = 5,
    FreeDraw = 6,
    StickyNote = 7,
}

impl TryFrom<i32> for ElementType {
    type Error = String;

    fn try_from(value: i32) -> Result<Self, Self::Error> {
        match value {
            0 => Ok(ElementType::Rectangle),
            1 => Ok(ElementType::Circle),
            2 => Ok(ElementType::Line),
            3 => Ok(ElementType::Text),
            4 => Ok(ElementType::Image),
            5 => Ok(ElementType::Arrow),
            6 => Ok(ElementType::FreeDraw),
            7 => Ok(ElementType::StickyNote),
            _ => Err(format!("Invalid ElementType value: {}", value)),
        }
    }
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateWhiteboard {
    pub title: String,
    #[serde(rename = "workspaceId")]
    pub workspace_id: Uuid,
    #[serde(rename = "createdBy")]
    pub created_by: Uuid,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateWhiteboardElement {
    #[serde(rename = "elementType")]
    pub element_type: ElementType,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    pub data: serde_json::Value,
    #[serde(rename = "zIndex")]
    pub z_index: i32,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateWhiteboardElement {
    pub x: Option<f64>,
    pub y: Option<f64>,
    pub width: Option<f64>,
    pub height: Option<f64>,
    pub data: Option<serde_json::Value>,
    #[serde(rename = "zIndex")]
    pub z_index: Option<i32>,
}
