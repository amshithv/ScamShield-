import { FileSearch } from "lucide-react";
import type { EvidenceItem } from "../../types/triage";
import { defangTextUrls } from "../../utils/sensitiveCheck";

interface EvidenceListProps {
  evidence: EvidenceItem[];
}

const SEVERITY_BADGE: Record<EvidenceItem["severity"], string> = {
  high: "bg-[#D9534F]/12 text-[#9C2B27] border-[#D9534F]/30",
  medium: "bg-[#E8A23A]/15 text-[#7A4E08] border-[#E8A23A]/40",
  low: "bg-[#27866F]/12 text-[#1B5E4E] border-[#27866F]/30",
};

export function EvidenceList({ evidence }: EvidenceListProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center gap-2">
        <FileSearch className="h-4 w-4 text-[#172B45]" aria-hidden="true" />
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#697586]">
            Section 3
          </span>
          <h4 className="text-sm font-bold text-[#172B45]">
            Why was it flagged?
          </h4>
        </div>
      </div>
      <p className="mt-1 text-xs text-[#697586]">
        Exact phrases from your redacted message, why each is concerning, and the manipulation technique used.
      </p>

      {evidence.length === 0 ? (
        <div className="mt-4 rounded-xl border border-slate-200 bg-[#F7F8FA]/80 p-4 text-xs leading-relaxed text-[#697586]">
          No suspicious indicator phrases were flagged in this message.
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {evidence.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-slate-200 bg-[#F7F8FA]/80 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${SEVERITY_BADGE[item.severity]}`}
                >
                  {item.signalLabel}
                </span>
              </div>
              <blockquote className="mt-2 break-words rounded-lg bg-white px-3 py-2 font-mono text-xs text-[#172B45] ring-1 ring-slate-200">
                &ldquo;{defangTextUrls(item.quote)}&rdquo;
              </blockquote>
              <p className="mt-2 text-xs leading-relaxed text-[#172B45]">
                <strong className="font-semibold">Why it is suspicious:</strong>{" "}
                <span className="text-[#697586]">{item.explanation}</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#172B45]">
                <strong className="font-semibold">Manipulation technique:</strong>{" "}
                <span className="text-[#697586]">{item.manipulationTechnique}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
