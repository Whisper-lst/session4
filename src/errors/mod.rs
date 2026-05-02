use thiserror::Error;
use actix_web::{HttpResponse, ResponseError};
use actix_web::http::StatusCode;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("Not found: {0}")]
    NotFound(String),

    #[error("Bad request: {0}")]
    BadRequest(String),

    #[error("Internal server error")]
    InternalError,

    #[error("Database error: {0}")]
    DatabaseError(#[from] sqlx::Error),
}

impl ResponseError for AppError {
    fn error_response(&self) -> HttpResponse {
        match self {
            AppError::NotFound(msg) => HttpResponse::NotFound().json(ErrorResponse {
                error: "Not Found".to_string(),
                message: msg.clone(),
            }),
            AppError::BadRequest(msg) => HttpResponse::BadRequest().json(ErrorResponse {
                error: "Bad Request".to_string(),
                message: msg.clone(),
            }),
            AppError::InternalError => HttpResponse::InternalServerError().json(ErrorResponse {
                error: "Internal Server Error".to_string(),
                message: "Something went wrong".to_string(),
            }),
            AppError::DatabaseError(e) => {
                tracing::error!("Database error: {:?}", e);
                HttpResponse::InternalServerError().json(ErrorResponse {
                    error: "Internal Server Error".to_string(),
                    message: "Database error occurred".to_string(),
                })
            }
        }
    }

    fn status_code(&self) -> StatusCode {
        match self {
            AppError::NotFound(_) => StatusCode::NOT_FOUND,
            AppError::BadRequest(_) => StatusCode::BAD_REQUEST,
            AppError::InternalError | AppError::DatabaseError(_) => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }
}

#[derive(serde::Serialize)]
struct ErrorResponse {
    error: String,
    message: String,
}
