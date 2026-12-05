import { ExternalLink, Flag } from "lucide-react";
import type { ReportingOption } from "../../types/triage";

interface ReportingOptionsProps {
  options: ReportingOption[];
  note?: string;
  sectionLabel?: string;
}

export function ReportingOptions({
  options,
  note,
  sectionLabel = "Section 7",
}: ReportingOptionsProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center gap-2">
        <Flag className="h-4 w-4 text-[#172B45]" aria-hidden="true" />
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#697586]">
            {sectionLabel}
          </span>
          <h4 className="text-sm font-bold text-[#172B45]">
            Report
          </h4>
        </div>
      </div>

      {note && (
        <p className="mt-1.5 text-xs leading-relaxed text-[#697586]">{note}</p>
      )}

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {options.map((opt) => (
          <div
            key={opt.id}
            className="rounded-xl border border-slate-200 bg-[#F7F8FA]/70 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#172B45]">{opt.name}</span>
              <span className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-[#697586] ring-1 ring-slate-200">
                {opt.channelType}
              </span>
            </div>
            <div className="mt-1 text-sm font-semibold text-[#27866F]">
              {opt.href ? (
                <a
                  href={opt.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline decoration-[#27866F]/40 underline-offset-2 hover:text-[#172B45]"
                >
                  <span>{opt.contactValue}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ) : (
                <span>{opt.contactValue}</span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#697586]">
              {opt.whenToUse}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
