use actix_web::{web, HttpResponse, Responder};
use sqlx::SqlitePool;
use uuid::Uuid;
use crate::models::{CreateDocument, UpdateDocument, Document, WorkspaceIdQuery};
use crate::errors::AppError;

pub async fn list_documents(
    pool: web::Data<SqlitePool>,
    query: web::Query<WorkspaceIdQuery>,
) -> Result<impl Responder, AppError> {
    let documents = sqlx::query_as!(
        Document,
        r#"
        SELECT id, title, content, workspace_id, created_by, created_at, updated_at, version
        FROM documents
        WHERE workspace_id = ?
        ORDER BY updated_at DESC
        "#,
        query.workspace_id
    )
    .fetch_all(pool.get_ref())
    .await?;

    Ok(HttpResponse::Ok().json(documents))
}

pub async fn get_document(
    pool: web::Data<SqlitePool>,
    document_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let document = sqlx::query_as!(
        Document,
        r#"
        SELECT id, title, content, workspace_id, created_by, created_at, updated_at, version
        FROM documents
        WHERE id = ?
        "#,
        document_id.into_inner()
    )
    .fetch_optional(pool.get_ref())
    .await?;

    match document {
        Some(doc) => Ok(HttpResponse::Ok().json(doc)),
        None => Err(AppError::NotFound("Document not found".to_string())),
    }
}

pub async fn create_document(
    pool: web::Data<SqlitePool>,
    create_doc: web::Json<CreateDocument>,
) -> Result<impl Responder, AppError> {
    let id = Uuid::new_v4();
    let now = chrono::Utc::now();

    sqlx::query!(
        r#"
        INSERT INTO documents (id, title, content, workspace_id, created_by, created_at, updated_at, version)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
        "#,
        id,
        create_doc.title,
        create_doc.content.clone().unwrap_or_default(),
        create_doc.workspace_id,
        create_doc.created_by,
        now,
        now
    )
    .execute(pool.get_ref())
    .await?;

    let document = Document {
        id,
        title: create_doc.title.clone(),
        content: create_doc.content.clone().unwrap_or_default(),
        workspace_id: create_doc.workspace_id,
        created_by: create_doc.created_by,
        created_at: now,
        updated_at: now,
        version: 1,
    };

    Ok(HttpResponse::Created().json(document))
}

pub async fn update_document(
    pool: web::Data<SqlitePool>,
    document_id: web::Path<Uuid>,
    update_doc: web::Json<UpdateDocument>,
) -> Result<impl Responder, AppError> {
    let doc_id = document_id.into_inner();
    let now = chrono::Utc::now();

    let current = sqlx::query_as!(
        Document,
        r#"
        SELECT id, title, content, workspace_id, created_by, created_at, updated_at, version
        FROM documents
        WHERE id = ?
        "#,
        doc_id
    )
    .fetch_optional(pool.get_ref())
    .await?;

    let current = match current {
        Some(doc) => doc,
        None => return Err(AppError::NotFound("Document not found".to_string())),
    };

    let new_title = update_doc.title.clone().unwrap_or(current.title);
    let new_content = update_doc.content.clone().unwrap_or(current.content);

    sqlx::query!(
        r#"
        UPDATE documents
        SET title = ?, content = ?, updated_at = ?, version = version + 1
        WHERE id = ?
        "#,
        new_title,
        new_content,
        now,
        doc_id
    )
    .execute(pool.get_ref())
    .await?;

    let updated = Document {
        id: doc_id,
        title: new_title,
        content: new_content,
        workspace_id: current.workspace_id,
        created_by: current.created_by,
        created_at: current.created_at,
        updated_at: now,
        version: current.version + 1,
    };

    Ok(HttpResponse::Ok().json(updated))
}

pub async fn delete_document(
    pool: web::Data<SqlitePool>,
    document_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let result = sqlx::query!(
        r#"
        DELETE FROM documents
        WHERE id = ?
        "#,
        document_id.into_inner()
    )
    .execute(pool.get_ref())
    .await?;

    if result.rows_affected() == 0 {
        Err(AppError::NotFound("Document not found".to_string()))
    } else {
        Ok(HttpResponse::NoContent().finish())
    }
}
