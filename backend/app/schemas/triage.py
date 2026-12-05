"""Stage 4 request, Gemini structured output, and hybrid API response schemas."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

ExperienceMode = Literal["prevent", "protect", "respond"]
MessageChannel = Literal["sms", "whatsapp", "call", "email", "other"]
RiskCategory = Literal[
    "HIGH_RISK",
    "SUSPICIOUS",
    "NO_MAJOR_RED_FLAGS",
    "INSUFFICIENT_INFORMATION",
]
EvidenceSeverity = Literal["high", "medium", "low"]
AnalysisMode = Literal["hybrid_ai", "rules_based"]


class HealthResponse(BaseModel):
    """Health check payload returned by GET /api/health."""

    status: Literal["ok"]
    service: str
    version: str
    environment: str
    gemini_configured: bool
    gemini_model: str
    rule_engine_active: bool
    timestamp_utc: str


class RedactRequest(BaseModel):
    """Preview request for POST /api/redact."""

    message: str = Field(..., min_length=1, max_length=4000)


class RedactedEntityItem(BaseModel):
    """Summary of one sensitive data type masked by redaction."""

    entity_type: str
    label: str
    count: int


class RedactionSummary(BaseModel):
    """Privacy redaction report attached to analysis responses."""

    redacted_text: str
    pii_detected_on_backend: bool
    entities_masked: list[RedactedEntityItem]
    notice: str


class AnalyzeRequest(BaseModel):
    """Request payload accepted by POST /api/analyze (receives client-redacted text)."""

    mode: ExperienceMode = Field(
        default="prevent",
        description="Triage experience: prevent, protect, or respond.",
    )
    message: str = Field(
        ...,
        min_length=3,
        max_length=4000,
        description="Redacted suspicious message or incident description to analyze.",
    )
    channel: MessageChannel = Field(
        default="sms",
        description="Communication channel where the message/interaction occurred.",
    )
    context: str | None = Field(
        default=None,
        max_length=1000,
        description="Optional context about what the user has clicked or shared.",
    )

    @field_validator("message")
    @classmethod
    def validate_non_empty_message(cls, value: str) -> str:
        """Trim surrounding whitespace and reject blank messages."""
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise ValueError("Message must contain at least 3 non-whitespace characters.")
        return cleaned

    @field_validator("context")
    @classmethod
    def clean_optional_context(cls, value: str | None) -> str | None:
        """Normalize empty optional context strings to None."""
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class EvidenceItem(BaseModel):
    """Single piece of verified evidence grounded inside the redacted message."""

    id: str
    quote: str = Field(
        ...,
        description="Exact phrase observed inside the submitted redacted message.",
    )
    risk_indicator: str
    signal_label: str
    manipulation_technique: str
    explanation: str
    severity: EvidenceSeverity


class PrimaryAction(BaseModel):
    """Single prioritised safe next action."""

    headline: str
    detail: str
    urgency: Literal["immediate", "caution", "routine"]


class ExplanationBlock(BaseModel):
    """Structured plain-language explanation."""

    summary: str
    tactic_breakdown: str
    legitimate_alternative: str | None = None


class ReportingOption(BaseModel):
    """Verified Indian reporting or verification pathway."""

    id: str
    name: str
    channel_type: str
    contact_value: str
    href: str | None = None
    when_to_use: str


class GeminiEvidenceDraft(BaseModel):
    """Evidence phrase extracted by Gemini before substring verification."""

    quote: str = Field(
        description="Exact verbatim substring copied from the untrusted redacted message."
    )
    signal_label: str = Field(description="Short label for the suspicious or notable cue.")
    manipulation_technique: str = Field(
        description="Psychological or social-engineering technique used (e.g., Artificial urgency, Fear of account loss, Authority intimidation)."
    )
    explanation: str = Field(description="Simple English explanation of why this cue matters.")
    severity: EvidenceSeverity


class GeminiStructuredOutput(BaseModel):
    """Strict structured JSON schema requested from Gemini."""

    risk_label: RiskCategory
    scam_category: str = Field(
        description="One of: bank_kyc, upi_payment, courier_parcel, fake_job, investment, authority_impersonation, general_suspicious, legitimate_notice, unclear."
    )
    psychological_manipulation: str = Field(
        description="Plain-English description of any psychological pressure, fear, urgency, or lure tactics."
    )
    summary: str = Field(
        description="Simple English explanation of the message intent and context."
    )
    evidence: list[GeminiEvidenceDraft] = Field(default_factory=list)
    primary_action: PrimaryAction
    actions_to_avoid: list[str] = Field(default_factory=list)
    verification_steps: list[str] = Field(default_factory=list)
    reporting_guidance: str = Field(
        description="Concise guidance on when/how to report via official Indian channels."
    )
    limitations: str = Field(
        description="Honest statement of uncertainty and what text analysis cannot verify."
    )
    analysis_mode: Literal["hybrid_ai"] = "hybrid_ai"


class AnalyzeResponse(BaseModel):
    """Unified Stage 4 hybrid or rules-based fallback triage response."""

    stage: str = Field(default="stage_4_hybrid_ai")
    analysis_mode: AnalysisMode
    analysis_mode_label: str
    llm_connected: bool
    fallback_reason: str | None = None
    request_id: str
    mode: ExperienceMode
    channel: MessageChannel

    # Required Stage 4 structured fields
    risk_label: RiskCategory
    scam_category: str
    scam_category_label: str
    summary: str
    evidence: list[EvidenceItem]
    primary_action: PrimaryAction
    actions_to_avoid: list[str]
    verification_steps: list[str]
    reporting_guidance: list[ReportingOption]
    reporting_guidance_note: str
    limitations: str

    # Supporting UI & privacy fields
    risk_title: str
    psychological_manipulation: str | None = None
    redaction_summary: RedactionSummary
    explanation: ExplanationBlock
    generated_at_utc: str
