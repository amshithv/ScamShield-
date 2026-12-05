import { ShieldCheck } from "lucide-react";

interface VerificationInstructionsProps {
  steps: string[];
}

export function VerificationInstructions({ steps }: VerificationInstructionsProps) {
  return (
    <div className="rounded-2xl border border-[#27866F]/30 bg-white p-5 shadow-2xs">
      <div className="flex items-center gap-2 text-[#1B5E4E]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#27866F]" aria-hidden="true" />
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[#697586]">
            Section 6
          </span>
          <h4 className="text-sm font-bold text-[#172B45]">
            Verify safely
          </h4>
        </div>
      </div>
      <p className="mt-1 text-xs text-[#697586]">
        Verify independently using official apps or websites—never call phone numbers or open links supplied in suspicious messages.
      </p>

      <ol className="mt-3 space-y-2.5">
        {steps.map((step, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2.5 text-sm leading-relaxed text-[#172B45]"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#27866F]/12 text-xs font-bold text-[#1B5E4E]">
              {idx + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
