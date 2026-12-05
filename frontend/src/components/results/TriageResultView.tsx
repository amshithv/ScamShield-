import { Info, ShieldAlert } from "lucide-react";
import type { TriageResult } from "../../types/triage";
import { ActionsToAvoid } from "./ActionsToAvoid";
import { EvidenceList } from "./EvidenceList";
import { ExplanationPanel } from "./ExplanationPanel";
import { PrimaryActionCard } from "./PrimaryActionCard";
import { ReportingOptions } from "./ReportingOptions";
import { RiskClassification } from "./RiskClassification";
import { ScamCategoryTag } from "./ScamCategoryTag";
import { ShareWarningCard } from "./ShareWarningCard";
import { VerificationInstructions } from "./VerificationInstructions";

interface TriageResultViewProps {
  result: TriageResult;
  onEscalateEmergency: () => void;
}

export function TriageResultView({
  result,
  onEscalateEmergency,
}: TriageResultViewProps) {
  return (
    <section
      aria-label="Triage analysis result"
      className="animate-fade-in mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <ScamCategoryTag categoryLabel={result.scamCategoryLabel} />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#27866F]/35 bg-[#27866F]/10 px-3 py-1 text-xs font-semibold text-[#1B5E4E]">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{result.sourceLabel}</span>
          </span>
        </div>

        <span className="text-xs text-[#697586]">
          Analysis mode: {result.sourceLabel}
        </span>
      </div>

      {/* SECTION 1: RISK CLASSIFICATION */}
      <RiskClassification
        riskLevel={result.riskLevel}
        riskTitle={result.riskTitle}
        uncertaintyNote={result.uncertaintyNote}
      />

      {/* SECTION 2: WHAT IS HAPPENING? & SECTION 3: WHY WAS IT FLAGGED? */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ExplanationPanel
          summary={result.explanation.summary}
          tacticBreakdown={result.explanation.tacticBreakdown}
          legitimateAlternative={result.explanation.legitimateAlternative}
        />
        <EvidenceList evidence={result.evidence} />
      </div>

      {/* SECTION 4: WHAT SHOULD I DO FIRST? */}
      <PrimaryActionCard
        headline={result.primaryAction.headline}
        detail={result.primaryAction.detail}
        urgency={result.primaryAction.urgency}
      />

      {/* SECTION 5: WHAT SHOULD I AVOID? & SECTION 6: VERIFY SAFELY */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ActionsToAvoid items={result.actionsToAvoid} />
        <VerificationInstructions steps={result.verificationInstructions} />
      </div>

      {/* SECTION 7: REPORT */}
      <ReportingOptions
        options={result.reportingOptions}
        note={result.reportingNote}
      />

      {/* SECTION 8: SHARE WARNING */}
      <ShareWarningCard
        scamCategory={result.scamCategory}
        riskLevel={result.riskLevel}
      />

      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[#D9534F]/25 bg-[#D9534F]/6 px-4 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-xs text-[#172B45]">
          <ShieldAlert className="h-4 w-4 shrink-0 text-[#D9534F]" aria-hidden="true" />
          <span>
            Already clicked a link, shared details, or sent money?
          </span>
        </div>
        <button
          type="button"
          onClick={onEscalateEmergency}
          className="rounded-lg bg-[#D9534F] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#c34541]"
        >
          Open Emergency Assistance
        </button>
      </div>
    </section>
  );
}
