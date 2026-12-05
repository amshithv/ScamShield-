import type { RiskCategory } from "./api";

export type RiskLevel = RiskCategory;

export type ScamCategoryId =
  | "bank_kyc"
  | "upi_payment"
  | "courier_parcel"
  | "fake_job"
  | "investment"
  | "authority_impersonation"
  | "general_suspicious"
  | "legitimate_notice"
  | "unclear";

export interface EvidenceItem {
  id: string;
  quote: string;
  signalLabel: string;
  manipulationTechnique: string;
  explanation: string;
  severity: "high" | "medium" | "low";
}

export interface ReportingOption {
  id: string;
  name: string;
  channelType: string;
  contactValue: string;
  href?: string;
  whenToUse: string;
}

export interface TriageResult {
  id: string;
  sourceLabel: string;
  riskLevel: RiskLevel;
  riskTitle: string;
  uncertaintyNote: string;
  scamCategory: string;
  scamCategoryLabel: string;
  redactedTextSubmitted: string;
  primaryAction: {
    headline: string;
    detail: string;
    urgency: "immediate" | "caution" | "routine";
  };
  evidence: EvidenceItem[];
  explanation: {
    summary: string;
    tacticBreakdown: string;
    legitimateAlternative: string | null;
  };
  actionsToAvoid: string[];
  verificationInstructions: string[];
  reportingOptions: ReportingOption[];
  reportingNote?: string;
}

export interface SampleMessageItem {
  id: string;
  title: string;
  channel: "SMS" | "WhatsApp";
  categoryLabel: string;
  scamCategory: ScamCategoryId;
  riskPreviewHint: RiskLevel;
  messageText: string;
}

export type EmergencyWorkflowId =
  | "only_received"
  | "clicked_link"
  | "shared_info"
  | "already_paid"
  | "remote_access"
  | "under_pressure";

export type ClickedLinkSubChoice =
  | "opened_only"
  | "entered_details"
  | "downloaded_app";

export interface GuidedEmergencyWorkflow {
  id: EmergencyWorkflowId;
  optionNumber: 1 | 2 | 3 | 4 | 5 | 6;
  track: "prevent" | "protect" | "respond";
  optionLabel: string;
  shortDescription: string;
  firstActionHeadline: string;
  firstActionDetail: string;
  urgency: "immediate" | "caution" | "routine";
  orderedSteps: string[];
  doNotDo: string[];
  verificationGuidance: string[];
  evidenceChecklist?: string[];
  recoveryDisclaimer?: string;
  reportingOptions: ReportingOption[];
}
