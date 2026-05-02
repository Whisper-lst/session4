use actix_web::{web, HttpResponse, Responder};
use sqlx::SqlitePool;
use uuid::Uuid;
use crate::models::{CreateTask, UpdateTask, Task, TaskStatus, WorkspaceIdQuery};
use crate::errors::AppError;

pub async fn list_tasks(
    pool: web::Data<SqlitePool>,
    query: web::Query<WorkspaceIdQuery>,
) -> Result<impl Responder, AppError> {
    let tasks = sqlx::query_as!(
        Task,
        r#"
        SELECT id, title, description, status, priority, workspace_id,
               assignee_id, creator_id, due_date, created_at, updated_at
        FROM tasks
        WHERE workspace_id = ?
        ORDER BY priority DESC, created_at
        "#,
        query.workspace_id
    )
    .fetch_all(pool.get_ref())
    .await?;

    Ok(HttpResponse::Ok().json(tasks))
}

pub async fn get_task(
    pool: web::Data<SqlitePool>,
    task_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let task = sqlx::query_as!(
        Task,
        r#"
        SELECT id, title, description, status, priority, workspace_id,
               assignee_id, creator_id, due_date, created_at, updated_at
        FROM tasks
        WHERE id = ?
        "#,
        task_id.into_inner()
    )
    .fetch_optional(pool.get_ref())
    .await?;

    match task {
        Some(t) => Ok(HttpResponse::Ok().json(t)),
        None => Err(AppError::NotFound("Task not found".to_string())),
    }
}

pub async fn create_task(
    pool: web::Data<SqlitePool>,
    create_task: web::Json<CreateTask>,
) -> Result<impl Responder, AppError> {
    let id = Uuid::new_v4();
    let now = chrono::Utc::now();
    let status = TaskStatus::Todo;
    let priority = create_task.priority.clone().unwrap_or(crate::models::TaskPriority::Medium);

    sqlx::query!(
        r#"
        INSERT INTO tasks (
            id, title, description, status, priority, workspace_id,
            assignee_id, creator_id, due_date, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        "#,
        id,
        create_task.title,
        create_task.description,
        status as i32,
        priority as i32,
        create_task.workspace_id,
        create_task.assignee_id,
        create_task.creator_id,
        create_task.due_date,
        now,
        now
    )
    .execute(pool.get_ref())
    .await?;

    let task = Task {
        id,
        title: create_task.title.clone(),
        description: create_task.description.clone(),
        status,
        priority,
        workspace_id: create_task.workspace_id,
        assignee_id: create_task.assignee_id,
        creator_id: create_task.creator_id,
        due_date: create_task.due_date,
        created_at: now,
        updated_at: now,
    };

    Ok(HttpResponse::Created().json(task))
}

pub async fn update_task(
    pool: web::Data<SqlitePool>,
    task_id: web::Path<Uuid>,
    update_task: web::Json<UpdateTask>,
) -> Result<impl Responder, AppError> {
    let task_id = task_id.into_inner();
    let now = chrono::Utc::now();

    let current = sqlx::query_as!(
        Task,
        r#"
        SELECT id, title, description, status, priority, workspace_id,
               assignee_id, creator_id, due_date, created_at, updated_at
        FROM tasks
        WHERE id = ?
        "#,
        task_id
    )
    .fetch_optional(pool.get_ref())
    .await?;

    let current = match current {
        Some(t) => t,
        None => return Err(AppError::NotFound("Task not found".to_string())),
    };

    let new_title = update_task.title.clone().unwrap_or(current.title);
    let new_description = update_task.description.clone().or(current.description);
    let new_status = update_task.status.clone().unwrap_or(current.status);
    let new_priority = update_task.priority.clone().unwrap_or(current.priority);
    let new_assignee = update_task.assignee_id.or(current.assignee_id);
    let new_due_date = update_task.due_date.or(current.due_date);

    sqlx::query!(
        r#"
        UPDATE tasks
        SET title = ?, description = ?, status = ?, priority = ?,
            assignee_id = ?, due_date = ?, updated_at = ?
        WHERE id = ?
        "#,
        new_title,
        new_description,
        new_status as i32,
        new_priority as i32,
        new_assignee,
        new_due_date,
        now,
        task_id
    )
    .execute(pool.get_ref())
    .await?;

    let updated = Task {
        id: task_id,
        title: new_title,
        description: new_description,
        status: new_status,
        priority: new_priority,
        workspace_id: current.workspace_id,
        assignee_id: new_assignee,
        creator_id: current.creator_id,
        due_date: new_due_date,
        created_at: current.created_at,
        updated_at: now,
    };

    Ok(HttpResponse::Ok().json(updated))
}

pub async fn delete_task(
    pool: web::Data<SqlitePool>,
    task_id: web::Path<Uuid>,
) -> Result<impl Responder, AppError> {
    let result = sqlx::query!(
        r#"DELETE FROM tasks WHERE id = ?"#,
        task_id.into_inner()
    )
    .execute(pool.get_ref())
    .await?;

    if result.rows_affected() == 0 {
        Err(AppError::NotFound("Task not found".to_string()))
    } else {
        Ok(HttpResponse::NoContent().finish())
    }
}
