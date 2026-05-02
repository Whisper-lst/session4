use sqlx::SqlitePool;
use std::env;

pub async fn establish_connection() -> SqlitePool {
    let database_url = env::var("DATABASE_URL")
        .unwrap_or_else(|_| "sqlite:workspace.db".to_string());

    let pool = SqlitePool::connect(&database_url)
        .await
        .expect("Failed to create pool");

    run_migrations(&pool).await;

    pool
}

async fn run_migrations(pool: &SqlitePool) {
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        "#
    )
    .execute(pool)
    .await
    .expect("Failed to create users table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS workspaces (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            owner_id TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (owner_id) REFERENCES users(id)
        );
        "#
    )
    .execute(pool)
    .await
    .expect("Failed to create workspaces table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            workspace_id TEXT NOT NULL,
            created_by TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            version INTEGER NOT NULL,
            FOREIGN KEY (workspace_id) REFERENCES workspaces(id),
            FOREIGN KEY (created_by) REFERENCES users(id)
        );
        "#
    )
    .execute(pool)
    .await
    .expect("Failed to create documents table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS whiteboards (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            workspace_id TEXT NOT NULL,
            created_by TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (workspace_id) REFERENCES workspaces(id),
            FOREIGN KEY (created_by) REFERENCES users(id)
        );
        "#
    )
    .execute(pool)
    .await
    .expect("Failed to create whiteboards table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS whiteboard_elements (
            id TEXT PRIMARY KEY,
            whiteboard_id TEXT NOT NULL,
            element_type INTEGER NOT NULL,
            x REAL NOT NULL,
            y REAL NOT NULL,
            width REAL NOT NULL,
            height REAL NOT NULL,
            data TEXT NOT NULL,
            z_index INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (whiteboard_id) REFERENCES whiteboards(id)
        );
        "#
    )
    .execute(pool)
    .await
    .expect("Failed to create whiteboard_elements table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS tasks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            status INTEGER NOT NULL,
            priority INTEGER NOT NULL,
            workspace_id TEXT NOT NULL,
            assignee_id TEXT,
            creator_id TEXT NOT NULL,
            due_date TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (workspace_id) REFERENCES workspaces(id),
            FOREIGN KEY (assignee_id) REFERENCES users(id),
            FOREIGN KEY (creator_id) REFERENCES users(id)
        );
        "#
    )
    .execute(pool)
    .await
    .expect("Failed to create tasks table");
}
