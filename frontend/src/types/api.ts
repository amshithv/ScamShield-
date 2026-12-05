export type ExperienceMode = "prevent" | "protect" | "respond";
export type MessageChannel = "sms" | "whatsapp" | "call" | "email" | "other";

export type RiskCategory =
  | "HIGH_RISK"
  | "SUSPICIOUS"
  | "NO_MAJOR_RED_FLAGS"
  | "INSUFFICIENT_INFORMATION";

export type AnalysisMode = "hybrid_ai" | "rules_based";

export interface HealthResponse {
  status: "ok";
  service: string;
  version: string;
  environment: string;
  gemini_configured: boolean;
  gemini_model: string;
  rule_engine_active: boolean;
  timestamp_utc: string;
}

export interface AnalyzeRequest {
  mode: ExperienceMode;
  message: string;
  channel: MessageChannel;
  context?: string;
}

export interface RedactedEntityItem {
  entity_type: string;
  label: string;
  count: number;
}

export interface RedactionSummary {
  redacted_text: string;
  pii_detected_on_backend: boolean;
  entities_masked: RedactedEntityItem[];
  notice: string;
}

export interface ApiEvidenceItem {
  id: string;
  quote: string;
  risk_indicator: string;
  signal_label: string;
  manipulation_technique: string;
  explanation: string;
  severity: "high" | "medium" | "low";
}

export interface ApiReportingOption {
  id: string;
  name: string;
  channel_type: string;
  contact_value: string;
  href?: string | null;
  when_to_use: string;
}

export interface AnalyzeResponse {
  stage: string;
  analysis_mode: AnalysisMode;
  analysis_mode_label: string;
  llm_connected: boolean;
  fallback_reason?: string | null;
  request_id: string;
  mode: ExperienceMode;
  channel: MessageChannel;
  risk_label: RiskCategory;
  scam_category: string;
  scam_category_label: string;
  summary: string;
  evidence: ApiEvidenceItem[];
  primary_action: {
    headline: string;
    detail: string;
    urgency: "immediate" | "caution" | "routine";
  };
  actions_to_avoid: string[];
  verification_steps: string[];
  reporting_guidance: ApiReportingOption[];
  reporting_guidance_note: string;
  limitations: string;
  risk_title: string;
  psychological_manipulation?: string | null;
  redaction_summary: RedactionSummary;
  explanation: {
    summary: string;
    tactic_breakdown: string;
    legitimate_alternative?: string | null;
  };
  generated_at_utc: string;
}

export interface ApiErrorFieldDetail {
  field: string;
  message: string;
  type: string;
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: ApiErrorFieldDetail[] | null;
  };
}
