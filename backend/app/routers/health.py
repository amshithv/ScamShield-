"""Health check router."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.schemas.triage import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def get_health(settings: Settings = Depends(get_settings)) -> HealthResponse:
    """Return service readiness and non-sensitive configuration status."""
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        gemini_configured=settings.is_gemini_configured,
        gemini_model=settings.gemini_model,
        rule_engine_active=True,
        timestamp_utc=datetime.now(timezone.utc).isoformat(),
    )
