import { ArrowDown, LifeBuoy, Shield, ShieldAlert, ShieldCheck } from "lucide-react";

interface HeroSectionProps {
  onStartAnalyse: () => void;
  onOpenEmergency: () => void;
}

const EXPERIENCE_PILLARS = [
  {
    badge: "PREVENT",
    title: "Check before acting",
    detail: "Spot evidence-backed manipulation cues in SMS & WhatsApp messages.",
    icon: Shield,
    accentClass: "text-[#27866F] bg-[#27866F]/10",
  },
  {
    badge: "PROTECT",
    title: "Contain active pressure",
    detail: "Calm steps if you clicked a link, shared details, or are on a call.",
    icon: ShieldAlert,
    accentClass: "text-[#9A630C] bg-[#E8A23A]/15",
  },
  {
    badge: "RESPOND",
    title: "Act fast after loss",
    detail: "Guided Golden Hour reporting to 1930, your bank, and cybercrime.gov.in.",
    icon: LifeBuoy,
    accentClass: "text-[#B4332F] bg-[#D9534F]/12",
  },
] as const;

export function HeroSection({ onStartAnalyse, onOpenEmergency }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="border-b border-slate-200/80 bg-white py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#F7F8FA] px-3.5 py-1.5 text-xs font-medium text-[#172B45]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#27866F]" aria-hidden="true" />
            <span>Evidence-based scam triage for Indian users · Hybrid AI + Rules</span>
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#172B45] sm:text-4xl lg:text-5xl">
            Pause before you click, pay or share.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#697586] sm:text-lg">
            Understand suspicious messages before they put your money or personal information at risk.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onStartAnalyse}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B45] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f395b] sm:w-auto"
            >
              <span>Analyse a suspicious message</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenEmergency}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#172B45] transition hover:border-slate-400 hover:bg-[#F7F8FA] sm:w-auto"
            >
              <span>Already clicked, shared or paid?</span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {EXPERIENCE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.badge}
                className="rounded-2xl border border-slate-200 bg-[#F7F8FA]/70 p-5 transition hover:border-slate-300"
              >
                <div className="flex items-center gap-2.5">
                  <span className={`inline-flex rounded-lg p-2 ${pillar.accentClass}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-bold tracking-wider text-[#172B45]">
                    {pillar.badge}
                  </span>
                </div>
                <h2 className="mt-3 text-sm font-semibold text-[#172B45]">
                  {pillar.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#697586]">
                  {pillar.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
