import { CheckCircle2, FileSearch, ShieldAlert } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Paste & redact sensitive details",
    description:
      "Review any SMS or WhatsApp message in a calm space. Remove OTPs, UPI PINs, Aadhaar, or account numbers before checking.",
    icon: FileSearch,
  },
  {
    number: "02",
    title: "Review evidence & honest uncertainty",
    description:
      "Instead of a vague score, see the exact phrases raising concern, how the tactic works, and what remains uncertain.",
    icon: ShieldAlert,
  },
  {
    number: "03",
    title: "Take one safe next action",
    description:
      "Get one clear priority step, independent verification instructions without replying to the sender, or guided emergency help.",
    icon: CheckCircle2,
  },
] as const;

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-t border-slate-200/80 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#27866F]">
            How It Works
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
            Built for clarity when a message makes you rush
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#697586] sm:text-base">
            SCAMSHIELD AI focuses on verifiable evidence, practical containment, and safe independent verification.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-[#F7F8FA]/60 p-6 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#172B45] shadow-2xs ring-1 ring-slate-200">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#697586]">
                    STEP {step.number}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#172B45]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#697586]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
