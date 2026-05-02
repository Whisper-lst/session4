use actix_web::{web, HttpResponse, Responder};
use sqlx::SqlitePool;
use uuid::Uuid;
use crate::models::{CreateWorkspace, UpdateWorkspace, Workspace};
use crate::errors::AppError;

pub async fn list_workspaces(
    pool: web::Data<SqlitePool>,
) -> Result<impl Responder, AppError> {
    let workspaces = sqlx::query_as!(
        Workspace,
        r#"
        SELECT id, name, description, owner_id, created_at, updated_at
        FROM workspaces
        ORDER BY created_at DESC
        "#
    )
    .fetch_all(pool.get_ref())
    .await?;

    Ok(HttpResponse::Ok().json(workspaces))
}

pub async fn get_workspace(
    pool: web::Data<SqlitePool>,
    workspace_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let workspace = sqlx::query_as!(
        Workspace,
        r#"
        SELECT id, name, description, owner_id, created_at, updated_at
        FROM workspaces
        WHERE id = ?
        "#,
        workspace_id.into_inner()
    )
    .fetch_optional(pool.get_ref())
    .await?;

    match workspace {
        Some(ws) => Ok(HttpResponse::Ok().json(ws)),
        None => Err(AppError::NotFound("Workspace not found".to_string())),
    }
}

pub async fn create_workspace(
    pool: web::Data<SqlitePool>,
    create_ws: web::Json<CreateWorkspace>,
) -> Result<impl Responder, AppError> {
    let id = Uuid::new_v4();
    let now = chrono::Utc::now();

    sqlx::query!(
        r#"
        INSERT INTO workspaces (id, name, description, owner_id, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
        "#,
        id,
        create_ws.name,
        create_ws.description,
        create_ws.owner_id,
        now,
        now
    )
    .execute(pool.get_ref())
    .await?;

    let workspace = Workspace {
        id,
        name: create_ws.name.clone(),
        description: create_ws.description.clone(),
        owner_id: create_ws.owner_id,
        created_at: now,
        updated_at: now,
    };

    Ok(HttpResponse::Created().json(workspace))
}

pub async fn update_workspace(
    pool: web::Data<SqlitePool>,
    workspace_id: web::Path<Uuid>,
    update_ws: web::Json<UpdateWorkspace>,
) -> Result<impl Responder, AppError> {
    let ws_id = workspace_id.into_inner();
    let now = chrono::Utc::now();

    let current = sqlx::query_as!(
        Workspace,
        r#"
        SELECT id, name, description, owner_id, created_at, updated_at
        FROM workspaces
        WHERE id = ?
        "#,
        ws_id
    )
    .fetch_optional(pool.get_ref())
    .await?;

    let current = match current {
        Some(ws) => ws,
        None => return Err(AppError::NotFound("Workspace not found".to_string())),
    };

    let new_name = update_ws.name.clone().unwrap_or(current.name);
    let new_description = update_ws.description.clone().or(current.description);

    sqlx::query!(
        r#"
        UPDATE workspaces
        SET name = ?, description = ?, updated_at = ?
        WHERE id = ?
        "#,
        new_name,
        new_description,
        now,
        ws_id
    )
    .execute(pool.get_ref())
    .await?;

    let updated = Workspace {
        id: ws_id,
        name: new_name,
        description: new_description,
        owner_id: current.owner_id,
        created_at: current.created_at,
        updated_at: now,
    };

    Ok(HttpResponse::Ok().json(updated))
}

pub async fn delete_workspace(
    pool: web::Data<SqlitePool>,
    workspace_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let ws_id = workspace_id.into_inner();

    let mut tx = pool.begin().await?;

    sqlx::query!(r#"DELETE FROM documents WHERE workspace_id = ?"#, ws_id)
        .execute(&mut *tx)
        .await?;

    sqlx::query!(
        r#"
        DELETE FROM whiteboard_elements 
        WHERE whiteboard_id IN (SELECT id FROM whiteboards WHERE workspace_id = ?)
        "#,
        ws_id
    )
    .execute(&mut *tx)
    .await?;

    sqlx::query!(r#"DELETE FROM whiteboards WHERE workspace_id = ?"#, ws_id)
        .execute(&mut *tx)
        .await?;

    sqlx::query!(r#"DELETE FROM tasks WHERE workspace_id = ?"#, ws_id)
        .execute(&mut *tx)
        .await?;

    let result = sqlx::query!(r#"DELETE FROM workspaces WHERE id = ?"#, ws_id)
        .execute(&mut *tx)
        .await?;

    tx.commit().await?;

    if result.rows_affected() == 0 {
        Err(AppError::NotFound("Workspace not found".to_string()))
    } else {
        Ok(HttpResponse::NoContent().finish())
    }
}
