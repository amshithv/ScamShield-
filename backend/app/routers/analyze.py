"""Stage 4 analyze & redaction validation router (zero persistence/logging)."""

from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.schemas.triage import (
    AnalyzeRequest,
    AnalyzeResponse,
    RedactedEntityItem,
    RedactRequest,
    RedactionSummary,
)
from app.services.redaction import redact_sensitive_data
from app.services.triage_engine import run_rule_based_triage

router = APIRouter(tags=["analyze"])


@router.post("/redact", response_model=RedactionSummary)
async def redact_message(payload: RedactRequest) -> RedactionSummary:
    """Apply backend redaction pass without storing or logging submitted text."""
    result = redact_sensitive_data(payload.message)
    return RedactionSummary(
        redacted_text=result.redacted_text,
        pii_detected_on_backend=result.was_modified,
        entities_masked=[
            RedactedEntityItem(
                entity_type=item.entity_type,
                label=item.label,
                count=item.count,
            )
            for item in result.entities_masked
        ],
        notice="Automated redaction may not catch every sensitive detail. Review carefully.",
    )


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_submission(
    payload: AnalyzeRequest,
    settings: Settings = Depends(get_settings),
) -> AnalyzeResponse:
    """Validate redacted input and run hybrid deterministic + Gemini analysis."""
    return run_rule_based_triage(payload, settings=settings)
