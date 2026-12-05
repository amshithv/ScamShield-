import { ArrowRightCircle } from "lucide-react";

interface PrimaryActionCardProps {
  headline: string;
  detail: string;
  urgency: "immediate" | "caution" | "routine";
  sectionLabel?: string;
}

const URGENCY_STYLES: Record<
  PrimaryActionCardProps["urgency"],
  { border: string; tagBg: string; tagText: string; tagLabel: string }
> = {
  immediate: {
    border: "border-[#172B45] bg-[#172B45] text-white",
    tagBg: "bg-[#D9534F] text-white",
    tagText: "text-slate-200",
    tagLabel: "What should I do first? · Prioritised Action",
  },
  caution: {
    border: "border-[#172B45] bg-[#172B45] text-white",
    tagBg: "bg-[#E8A23A] text-[#172B45]",
    tagText: "text-slate-200",
    tagLabel: "What should I do first? · Prioritised Action",
  },
  routine: {
    border: "border-[#27866F] bg-[#172B45] text-white",
    tagBg: "bg-[#27866F] text-white",
    tagText: "text-slate-200",
    tagLabel: "What should I do first? · Next Step",
  },
};

export function PrimaryActionCard({
  headline,
  detail,
  urgency,
  sectionLabel = "Section 4",
}: PrimaryActionCardProps) {
  const style = URGENCY_STYLES[urgency];

  return (
    <div className={`rounded-2xl border p-5 shadow-sm ${style.border}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
          {sectionLabel}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${style.tagBg}`}
        >
          <ArrowRightCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{style.tagLabel}</span>
        </span>
      </div>
      <p className="mt-3 text-base font-bold leading-snug text-white sm:text-lg">
        {headline}
      </p>
      <p className={`mt-2 text-sm leading-relaxed ${style.tagText}`}>{detail}</p>
    </div>
  );
}
