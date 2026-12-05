import { EyeOff, Lock, ShieldCheck } from "lucide-react";

const PRIVACY_PILLARS = [
  {
    icon: EyeOff,
    title: "Sensitive-data caution first",
    description:
      "We actively remind you not to submit OTPs, UPI PINs, Aadhaar, PAN, CVV, or bank account numbers. Automated redaction will strip sensitive tokens before AI processing in upcoming stages.",
  },
  {
    icon: Lock,
    title: "No accounts, no message storage",
    description:
      "SCAMSHIELD AI does not require a login and does not store your submitted messages in a database.",
  },
  {
    icon: ShieldCheck,
    title: "Honest uncertainty over false confidence",
    description:
      "We never declare an unknown message '100% safe'. When context is missing, we clearly state limitations and guide you to verify independently.",
  },
] as const;

export function PrivacySection() {
  return (
    <section id="privacy" className="border-t border-slate-200/80 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#27866F]">
            Privacy &amp; Trust Commitments
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
            Designed to protect your privacy while you verify
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#697586] sm:text-base">
            Checking a suspicious message should never expose more personal information than necessary.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PRIVACY_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-[#F7F8FA]/60 p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#172B45]/8 text-[#172B45]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-[#172B45]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#697586]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
