import { Info } from "lucide-react";

interface ExplanationPanelProps {
  summary: string;
  tacticBreakdown: string;
  legitimateAlternative: string | null;
}

export function ExplanationPanel({
  summary,
  tacticBreakdown,
  legitimateAlternative,
}: ExplanationPanelProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 text-[#172B45]" aria-hidden="true" />
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#697586]">
            Section 2
          </span>
          <h4 className="text-sm font-bold text-[#172B45]">What is happening?</h4>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#172B45]">{summary}</p>
      <p className="mt-2 text-sm leading-relaxed text-[#697586]">
        {tacticBreakdown}
      </p>

      {legitimateAlternative && (
        <div className="mt-3 rounded-xl border border-slate-200 bg-[#F7F8FA] p-3.5 text-xs leading-relaxed text-[#697586]">
          <strong className="text-[#172B45]">When could this be legitimate? </strong>
          {legitimateAlternative}
        </div>
      )}
    </div>
  );
}
