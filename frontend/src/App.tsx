import { useMemo, useRef, useState } from "react";
import { ApiClientError, submitAnalysis } from "./api/client";
import { MessageAnalyser } from "./components/analyser/MessageAnalyser";
import { SampleMessages } from "./components/analyser/SampleMessages";
import { EmergencySection } from "./components/emergency/EmergencySection";
import { HeroSection } from "./components/hero/HeroSection";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { TriageResultView } from "./components/results/TriageResultView";
import { HowItWorksSection } from "./components/sections/HowItWorksSection";
import { PrivacySection } from "./components/sections/PrivacySection";
import { SafetyResourcesSection } from "./components/sections/SafetyResourcesSection";
import { SAMPLE_MESSAGES } from "./data/previewData";
import type { AnalyzeResponse, ApiErrorFieldDetail, MessageChannel } from "./types/api";
import type {
  EmergencyWorkflowId,
  SampleMessageItem,
  TriageResult,
} from "./types/triage";
import { redactSensitiveData } from "./utils/sensitiveCheck";

interface AnalyserErrorState {
  title?: string;
  code?: string;
  message: string;
  details?: ApiErrorFieldDetail[] | null;
  retryable?: boolean;
}

function mapApiResponseToView(api: AnalyzeResponse): TriageResult {
  return {
    id: api.request_id,
    sourceLabel: api.analysis_mode_label,
    riskLevel: api.risk_label,
    riskTitle: api.risk_title,
    uncertaintyNote: api.limitations,
    scamCategory: api.scam_category,
    scamCategoryLabel: api.scam_category_label,
    redactedTextSubmitted: api.redaction_summary.redacted_text,
    primaryAction: api.primary_action,
    evidence: api.evidence.map((item) => ({
      id: item.id,
      quote: item.quote,
      signalLabel: item.signal_label,
      manipulationTechnique: item.manipulation_technique,
      explanation: item.explanation,
      severity: item.severity,
    })),
    explanation: {
      summary: api.summary,
      tacticBreakdown:
        api.psychological_manipulation ?? api.explanation.tactic_breakdown,
      legitimateAlternative: api.explanation.legitimate_alternative ?? null,
    },
    actionsToAvoid: api.actions_to_avoid,
    verificationInstructions: api.verification_steps,
    reportingOptions: api.reporting_guidance.map((opt) => ({
      id: opt.id,
      name: opt.name,
      channelType: opt.channel_type,
      contactValue: opt.contact_value,
      href: opt.href ?? undefined,
      whenToUse: opt.when_to_use,
    })),
    reportingNote: api.reporting_guidance_note,
  };
}

export function App() {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const analyserSectionRef = useRef<HTMLElement | null>(null);
  const resultSectionRef = useRef<HTMLDivElement | null>(null);
  const emergencySectionWrapRef = useRef<HTMLDivElement | null>(null);

  const [message, setMessage] = useState<string>("");
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [confirmedRedaction, setConfirmedRedaction] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<AnalyserErrorState | null>(null);
  const [analysisResult, setAnalysisResult] = useState<TriageResult | null>(null);

  const [selectedWorkflowId, setSelectedWorkflowId] =
    useState<EmergencyWorkflowId>("only_received");

  const redaction = useMemo(() => redactSensitiveData(message), [message]);

  function scrollToAnalyserAndFocus() {
    analyserSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 300);
  }

  function openEmergencyGuidance(defaultWorkflow?: EmergencyWorkflowId) {
    if (defaultWorkflow) {
      setSelectedWorkflowId(defaultWorkflow);
    }
    emergencySectionWrapRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function handleMessageChange(nextValue: string) {
    setMessage(nextValue);
    setSelectedSampleId(null);
    setConfirmedRedaction(false);
    if (error) {
      setError(null);
    }
  }

  function handleClear() {
    setMessage("");
    setSelectedSampleId(null);
    setConfirmedRedaction(false);
    setAnalysisResult(null);
    setError(null);
    textareaRef.current?.focus();
  }

  async function runRedactedAnalysis(rawText: string, channel: MessageChannel) {
    const localRedaction = redactSensitiveData(rawText);
    const redactedTrimmed = localRedaction.redactedText.trim();

    if (redactedTrimmed.length < 3) {
      setError({
        title: "Message too short",
        code: "INPUT_REQUIRED",
        message:
          "Please enter at least 3 characters of a suspicious SMS or WhatsApp message, or choose an illustrative sample below.",
        retryable: false,
      });
      textareaRef.current?.focus();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Strictly transmit ONLY the client-redacted text—never the raw input.
      const response = await submitAnalysis({
        mode: "prevent",
        channel,
        message: redactedTrimmed,
      });
      setAnalysisResult(mapApiResponseToView(response));
      window.requestAnimationFrame(() => {
        resultSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } catch (err) {
      setAnalysisResult(null);
      if (err instanceof ApiClientError) {
        setError({
          title:
            err.code === "NETWORK_ERROR"
              ? "Unable to reach SCAMSHIELD AI backend"
              : "Analysis Request Error",
          code: err.code,
          message: err.message,
          details: err.details,
          retryable: err.status >= 500 || err.status === 408 || err.status === 0,
        });
      } else {
        setError({
          title: "Unexpected Error",
          code: "UNEXPECTED_ERROR",
          message: "Something went wrong while analysing the redacted message.",
          retryable: true,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSelectSample(sample: SampleMessageItem) {
    setMessage(sample.messageText);
    setSelectedSampleId(sample.id);
    setConfirmedRedaction(true);
    setError(null);
    setAnalysisResult(null);
    scrollToAnalyserAndFocus();
  }

  function handleAnalyse() {
    const trimmed = message.trim();
    if (trimmed.length < 3) {
      setError({
        title: "Message required",
        code: "INPUT_REQUIRED",
        message:
          "Please paste a suspicious SMS or WhatsApp message (at least 3 characters) before confirming analysis.",
        retryable: false,
      });
      textareaRef.current?.focus();
      return;
    }

    if (!confirmedRedaction) {
      setError({
        title: "Confirmation required",
        code: "CONFIRMATION_REQUIRED",
        message:
          "Please review the Redacted Preview box and tick the confirmation checkbox to confirm only the redacted text should be sent.",
        retryable: false,
      });
      return;
    }

    const matchedSample = SAMPLE_MESSAGES.find(
      (item) =>
        item.id === selectedSampleId ||
        item.messageText.trim() === message.trim(),
    );
    const channel: MessageChannel =
      matchedSample?.channel === "WhatsApp" ? "whatsapp" : "sms";
    void runRedactedAnalysis(message, channel);
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#172B45]">
      <Header />

      <main>
        <HeroSection
          onStartAnalyse={scrollToAnalyserAndFocus}
          onOpenEmergency={() => openEmergencyGuidance("clicked_link")}
        />

        <section
          id="analyser"
          ref={analyserSectionRef}
          aria-label="Message analyser and sample previews"
          className="py-12 sm:py-16"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <MessageAnalyser
              textareaRef={textareaRef}
              message={message}
              redaction={redaction}
              confirmedRedaction={confirmedRedaction}
              loading={loading}
              error={error}
              onMessageChange={handleMessageChange}
              onConfirmChange={(checked) => {
                setConfirmedRedaction(checked);
                if (checked && error?.code === "CONFIRMATION_REQUIRED") {
                  setError(null);
                }
              }}
              onClear={handleClear}
              onAnalyse={handleAnalyse}
              onRetry={handleAnalyse}
              onDismissError={() => setError(null)}
            />

            <div ref={resultSectionRef} className="scroll-mt-20">
              {analysisResult && !loading && (
                <TriageResultView
                  result={analysisResult}
                  onEscalateEmergency={() => openEmergencyGuidance("already_paid")}
                />
              )}
            </div>

            <SampleMessages
              samples={SAMPLE_MESSAGES}
              selectedSampleId={selectedSampleId}
              onSelectSample={handleSelectSample}
            />
          </div>
        </section>

        <div ref={emergencySectionWrapRef}>
          <EmergencySection
            selectedWorkflowId={selectedWorkflowId}
            onSelectWorkflow={setSelectedWorkflowId}
            onGoToAnalyser={scrollToAnalyserAndFocus}
          />
        </div>

        <HowItWorksSection />
        <SafetyResourcesSection />
        <PrivacySection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
