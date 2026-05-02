use serde::Deserialize;
use uuid::Uuid;

#[derive(Debug, Clone, Deserialize)]
pub struct WorkspaceIdQuery {
    pub workspace_id: Uuid,
}
