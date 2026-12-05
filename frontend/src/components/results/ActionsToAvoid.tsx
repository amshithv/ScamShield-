import { Ban } from "lucide-react";

interface ActionsToAvoidProps {
  items: string[];
  sectionLabel?: string;
}

export function ActionsToAvoid({
  items,
  sectionLabel = "Section 5",
}: ActionsToAvoidProps) {
  return (
    <div className="rounded-2xl border border-[#D9534F]/30 bg-white p-5 shadow-2xs">
      <div className="flex items-center gap-2 text-[#B4332F]">
        <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#697586]">
            {sectionLabel}
          </span>
          <h4 className="text-sm font-bold text-[#B4332F]">What should I avoid?</h4>
        </div>
      </div>

      <ul className="mt-3 space-y-2.5">
        {items.map((item, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#172B45]"
          >
            <span
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9534F]"
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
