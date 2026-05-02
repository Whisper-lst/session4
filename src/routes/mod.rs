use actix_web::web;

pub mod document_routes;
pub mod whiteboard_routes;
pub mod task_routes;
pub mod workspace_routes;

pub use document_routes::*;
pub use whiteboard_routes::*;
pub use task_routes::*;
pub use workspace_routes::*;

pub fn document_routes() -> actix_web::Scope {
    web::scope("/api/documents")
        .route("", web::get().to(handlers::document::list_documents))
        .route("", web::post().to(handlers::document::create_document))
        .route("/{id}", web::get().to(handlers::document::get_document))
        .route("/{id}", web::put().to(handlers::document::update_document))
        .route("/{id}", web::delete().to(handlers::document::delete_document))
}

pub fn whiteboard_routes() -> actix_web::Scope {
    web::scope("/api/whiteboards")
        .route("", web::get().to(handlers::whiteboard::list_whiteboards))
        .route("", web::post().to(handlers::whiteboard::create_whiteboard))
        .route("/{id}", web::get().to(handlers::whiteboard::get_whiteboard))
        .route("/{id}", web::delete().to(handlers::whiteboard::delete_whiteboard))
        .route("/{id}/elements", web::get().to(handlers::whiteboard::list_elements))
        .route("/{id}/elements", web::post().to(handlers::whiteboard::create_element))
        .route("/{id}/elements/{element_id}", web::put().to(handlers::whiteboard::update_element))
        .route("/{id}/elements/{element_id}", web::delete().to(handlers::whiteboard::delete_element))
}

pub fn task_routes() -> actix_web::Scope {
    web::scope("/api/tasks")
        .route("", web::get().to(handlers::task::list_tasks))
        .route("", web::post().to(handlers::task::create_task))
        .route("/{id}", web::get().to(handlers::task::get_task))
        .route("/{id}", web::put().to(handlers::task::update_task))
        .route("/{id}", web::delete().to(handlers::task::delete_task))
}

pub fn workspace_routes() -> actix_web::Scope {
    web::scope("/api/workspaces")
        .route("", web::get().to(handlers::workspace::list_workspaces))
        .route("", web::post().to(handlers::workspace::create_workspace))
        .route("/{id}", web::get().to(handlers::workspace::get_workspace))
        .route("/{id}", web::put().to(handlers::workspace::update_workspace))
        .route("/{id}", web::delete().to(handlers::workspace::delete_workspace))
}
