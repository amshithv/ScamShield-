import { FileText, Sparkles } from "lucide-react";
import type { SampleMessageItem } from "../../types/triage";

interface SampleMessagesProps {
  samples: SampleMessageItem[];
  selectedSampleId: string | null;
  onSelectSample: (sample: SampleMessageItem) => void;
}

const RISK_DOT_STYLES: Record<SampleMessageItem["riskPreviewHint"], string> = {
  HIGH_RISK: "bg-[#D9534F]",
  SUSPICIOUS: "bg-[#E8A23A]",
  INSUFFICIENT_INFORMATION: "bg-[#697586]",
  NO_MAJOR_RED_FLAGS: "bg-[#27866F]",
};

export function SampleMessages({
  samples,
  selectedSampleId,
  onSelectSample,
}: SampleMessagesProps) {
  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#172B45]" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[#172B45]">
            Sample messages to preview
          </h3>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#697586]">
          All examples below are illustrative
        </span>
      </div>

      <p className="mt-1 text-xs text-[#697586]">
        Select any illustrative example to load it into the analyser, review the redacted preview, and click Confirm &amp; Analyse.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {samples.map((sample) => {
          const isSelected = selectedSampleId === sample.id;
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample)}
              aria-pressed={isSelected}
              className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                isSelected
                  ? "border-[#172B45] bg-[#172B45]/4 ring-1 ring-[#172B45]"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#697586]">
                    <span
                      className={`h-2 w-2 rounded-full ${RISK_DOT_STYLES[sample.riskPreviewHint]}`}
                      aria-hidden="true"
                    />
                    {sample.channel}
                  </span>
                  <span className="rounded bg-[#F7F8FA] px-1.5 py-0.5 text-[10px] font-medium text-[#697586]">
                    Illustrative
                  </span>
                </div>

                <div className="mt-2 flex items-start gap-1.5">
                  <FileText
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#697586] group-hover:text-[#172B45]"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold leading-snug text-[#172B45]">
                    {sample.title}
                  </span>
                </div>
              </div>

              <span className="mt-2.5 text-[11px] text-[#697586]">
                {sample.categoryLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
