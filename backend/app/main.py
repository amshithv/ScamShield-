"""FastAPI application entry point for SCAMSHIELD AI."""

import logging

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.errors import ErrorDetail, ErrorResponse, register_exception_handlers
from app.routers import analyze, health

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)

MAX_REQUEST_BODY_BYTES = 64 * 1024  # 64 KB cap to prevent oversized payload abuse


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    settings = get_settings()

    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Evidence-based scam triage and response assistant for Indian users.",
    )

    @app.middleware("http")
    async def enforce_max_body_size(request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > MAX_REQUEST_BODY_BYTES:
                    payload = ErrorResponse(
                        error=ErrorDetail(
                            code="PAYLOAD_TOO_LARGE",
                            message="Request body exceeds maximum allowed size.",
                        )
                    )
                    return JSONResponse(
                        status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                        content=payload.model_dump(),
                    )
            except ValueError:
                pass
        return await call_next(request)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
    )

    register_exception_handlers(app)

    app.include_router(health.router, prefix="/api")
    app.include_router(analyze.router, prefix="/api")

    return app


app = create_app()
