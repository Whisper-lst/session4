pub mod models;
pub mod routes;
pub mod handlers;
pub mod db;
pub mod errors;

use actix_web::{App, HttpServer, web};
use actix_cors::Cors;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "workspace_backend=debug,actix_web=info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let port = std::env::var("PORT").unwrap_or_else(|_| "8080".to_string());
    let addr = format!("127.0.0.1:{}", port);

    tracing::info!("Starting server at http://{}", addr);

    let pool = db::establish_connection().await;

    HttpServer::new(move || {
        let cors = Cors::default()
            .allow_any_origin()
            .allow_any_method()
            .allow_any_header()
            .max_age(3600);

        App::new()
            .wrap(cors)
            .app_data(web::Data::new(pool.clone()))
            .service(routes::document_routes())
            .service(routes::whiteboard_routes())
            .service(routes::task_routes())
            .service(routes::workspace_routes())
    })
    .bind(&addr)?
    .run()
    .await
}
