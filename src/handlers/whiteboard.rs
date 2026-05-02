use actix_web::{web, HttpResponse, Responder};
use sqlx::SqlitePool;
use uuid::Uuid;
use crate::models::{
    CreateWhiteboard, CreateWhiteboardElement, UpdateWhiteboardElement,
    Whiteboard, WhiteboardElement, WorkspaceIdQuery,
};
use crate::errors::AppError;

pub async fn list_whiteboards(
    pool: web::Data<SqlitePool>,
    query: web::Query<WorkspaceIdQuery>,
) -> Result<impl Responder, AppError> {
    let whiteboards = sqlx::query_as!(
        Whiteboard,
        r#"
        SELECT id, title, workspace_id, created_by, created_at, updated_at
        FROM whiteboards
        WHERE workspace_id = ?
        ORDER BY updated_at DESC
        "#,
        query.workspace_id
    )
    .fetch_all(pool.get_ref())
    .await?;

    Ok(HttpResponse::Ok().json(whiteboards))
}

pub async fn get_whiteboard(
    pool: web::Data<SqlitePool>,
    whiteboard_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let whiteboard = sqlx::query_as!(
        Whiteboard,
        r#"
        SELECT id, title, workspace_id, created_by, created_at, updated_at
        FROM whiteboards
        WHERE id = ?
        "#,
        whiteboard_id.into_inner()
    )
    .fetch_optional(pool.get_ref())
    .await?;

    match whiteboard {
        Some(wb) => Ok(HttpResponse::Ok().json(wb)),
        None => Err(AppError::NotFound("Whiteboard not found".to_string())),
    }
}

pub async fn create_whiteboard(
    pool: web::Data<SqlitePool>,
    create_wb: web::Json<CreateWhiteboard>,
) -> Result<impl Responder, AppError> {
    let id = Uuid::new_v4();
    let now = chrono::Utc::now();

    sqlx::query!(
        r#"
        INSERT INTO whiteboards (id, title, workspace_id, created_by, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
        "#,
        id,
        create_wb.title,
        create_wb.workspace_id,
        create_wb.created_by,
        now,
        now
    )
    .execute(pool.get_ref())
    .await?;

    let whiteboard = Whiteboard {
        id,
        title: create_wb.title.clone(),
        workspace_id: create_wb.workspace_id,
        created_by: create_wb.created_by,
        created_at: now,
        updated_at: now,
    };

    Ok(HttpResponse::Created().json(whiteboard))
}

pub async fn delete_whiteboard(
    pool: web::Data<SqlitePool>,
    whiteboard_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let wb_id = whiteboard_id.into_inner();

    sqlx::query!(
        r#"DELETE FROM whiteboard_elements WHERE whiteboard_id = ?"#,
        wb_id
    )
    .execute(pool.get_ref())
    .await?;

    let result = sqlx::query!(
        r#"DELETE FROM whiteboards WHERE id = ?"#,
        wb_id
    )
    .execute(pool.get_ref())
    .await?;

    if result.rows_affected() == 0 {
        Err(AppError::NotFound("Whiteboard not found".to_string()))
    } else {
        Ok(HttpResponse::NoContent().finish())
    }
}

pub async fn list_elements(
    pool: web::Data<SqlitePool>,
    whiteboard_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let elements = sqlx::query_as!(
        WhiteboardElement,
        r#"
        SELECT id, whiteboard_id, element_type, x, y, width, height, data, z_index, created_at, updated_at
        FROM whiteboard_elements
        WHERE whiteboard_id = ?
        ORDER BY z_index, created_at
        "#,
        whiteboard_id.into_inner()
    )
    .fetch_all(pool.get_ref())
    .await?;

    Ok(HttpResponse::Ok().json(elements))
}

pub async fn create_element(
    pool: web::Data<SqlitePool>,
    whiteboard_id: web::Path<Uuid>,
    create_element: web::Json<CreateWhiteboardElement>,
) -> Result<impl Responder, AppError> {
    let id = Uuid::new_v4();
    let wb_id = whiteboard_id.into_inner();
    let now = chrono::Utc::now();

    sqlx::query!(
        r#"
        INSERT INTO whiteboard_elements (
            id, whiteboard_id, element_type, x, y, width, height, data, z_index, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        "#,
        id,
        wb_id,
        create_element.element_type as i32,
        create_element.x,
        create_element.y,
        create_element.width,
        create_element.height,
        create_element.data,
        create_element.z_index,
        now,
        now
    )
    .execute(pool.get_ref())
    .await?;

    let element = WhiteboardElement {
        id,
        whiteboard_id: wb_id,
        element_type: create_element.element_type.clone(),
        x: create_element.x,
        y: create_element.y,
        width: create_element.width,
        height: create_element.height,
        data: create_element.data.clone(),
        z_index: create_element.z_index,
        created_at: now,
        updated_at: now,
    };

    Ok(HttpResponse::Created().json(element))
}

pub async fn update_element(
    pool: web::Data<SqlitePool>,
    path: web::Path<(Uuid, Uuid)>,
    update_element: web::Json<UpdateWhiteboardElement>,
) -> Result<impl Responder, AppError> {
    let (_wb_id, element_id) = path.into_inner();
    let now = chrono::Utc::now();

    let current = sqlx::query_as!(
        WhiteboardElement,
        r#"
        SELECT id, whiteboard_id, element_type, x, y, width, height, data, z_index, created_at, updated_at
        FROM whiteboard_elements
        WHERE id = ?
        "#,
        element_id
    )
    .fetch_optional(pool.get_ref())
    .await?;

    let current = match current {
        Some(el) => el,
        None => return Err(AppError::NotFound("Element not found".to_string())),
    };

    let new_x = update_element.x.unwrap_or(current.x);
    let new_y = update_element.y.unwrap_or(current.y);
    let new_width = update_element.width.unwrap_or(current.width);
    let new_height = update_element.height.unwrap_or(current.height);
    let new_data = update_element.data.clone().unwrap_or(current.data);
    let new_z_index = update_element.z_index.unwrap_or(current.z_index);

    sqlx::query!(
        r#"
        UPDATE whiteboard_elements
        SET x = ?, y = ?, width = ?, height = ?, data = ?, z_index = ?, updated_at = ?
        WHERE id = ?
        "#,
        new_x,
        new_y,
        new_width,
        new_height,
        new_data,
        new_z_index,
        now,
        element_id
    )
    .execute(pool.get_ref())
    .await?;

    let updated = WhiteboardElement {
        id: element_id,
        whiteboard_id: current.whiteboard_id,
        element_type: current.element_type,
        x: new_x,
        y: new_y,
        width: new_width,
        height: new_height,
        data: new_data,
        z_index: new_z_index,
        created_at: current.created_at,
        updated_at: now,
    };

    Ok(HttpResponse::Ok().json(updated))
}

pub async fn delete_element(
    pool: web::Data<SqlitePool>,
    path: web::Path<(Uuid, Uuid)>,
) -> Result<impl Responder, AppError> {
    let (_wb_id, element_id) = path.into_inner();

    let result = sqlx::query!(
        r#"DELETE FROM whiteboard_elements WHERE id = ?"#,
        element_id
    )
    .execute(pool.get_ref())
    .await?;

    if result.rows_affected() == 0 {
        Err(AppError::NotFound("Element not found".to_string()))
    } else {
        Ok(HttpResponse::NoContent().finish())
    }
}
