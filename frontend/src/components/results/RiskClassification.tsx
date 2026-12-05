import { AlertOctagon, AlertTriangle, HelpCircle, ShieldCheck } from "lucide-react";
import type { RiskLevel } from "../../types/triage";

interface RiskClassificationProps {
  riskLevel: RiskLevel;
  riskTitle: string;
  uncertaintyNote: string;
}

const RISK_STYLES: Record<
  RiskLevel,
  {
    container: string;
    badge: string;
    label: string;
    icon: typeof AlertOctagon;
  }
> = {
  HIGH_RISK: {
    container: "border-[#D9534F]/35 bg-[#D9534F]/6",
    badge: "bg-[#D9534F] text-white",
    label: "HIGH RISK",
    icon: AlertOctagon,
  },
  SUSPICIOUS: {
    container: "border-[#E8A23A]/45 bg-[#E8A23A]/10",
    badge: "bg-[#E8A23A] text-[#172B45]",
    label: "SUSPICIOUS",
    icon: AlertTriangle,
  },
  INSUFFICIENT_INFORMATION: {
    container: "border-slate-300 bg-[#F7F8FA]",
    badge: "bg-[#172B45] text-white",
    label: "INSUFFICIENT INFORMATION",
    icon: HelpCircle,
  },
  NO_MAJOR_RED_FLAGS: {
    container: "border-[#27866F]/35 bg-[#27866F]/8",
    badge: "bg-[#27866F] text-white",
    label: "NO MAJOR RED FLAGS",
    icon: ShieldCheck,
  },
};

export function RiskClassification({
  riskLevel,
  riskTitle,
  uncertaintyNote,
}: RiskClassificationProps) {
  const style = RISK_STYLES[riskLevel];
  const Icon = style.icon;

  return (
    <div className={`rounded-2xl border p-5 ${style.container}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#697586]">
            Section 1 · Risk Classification
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${style.badge}`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{style.label}</span>
          </span>
        </div>
        <span className="text-xs font-medium text-[#697586]">
          Qualitative assessment (no percentage score)
        </span>
      </div>

      <h3 className="mt-3 text-lg font-bold text-[#172B45]">{riskTitle}</h3>

      <p className="mt-2 text-xs leading-relaxed text-[#697586]">
        <strong className="text-[#172B45]">Honest limitations:</strong> {uncertaintyNote}
      </p>
    </div>
  );
}
