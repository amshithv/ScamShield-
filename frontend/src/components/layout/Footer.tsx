import { ExternalLink, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-[#172B45]">
              <ShieldCheck className="h-5 w-5 text-[#27866F]" aria-hidden="true" />
              <span className="text-sm font-bold tracking-tight">SCAMSHIELD AI</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#697586]">
              Evidence-based scam triage and response guidance for Indian users across PREVENT, PROTECT, and RESPOND experiences.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#172B45]">
              Privacy &amp; Disclaimer
            </h3>
            <p className="mt-2.5 text-xs leading-relaxed text-[#697586]">
              SCAMSHIELD AI is an independent triage tool and is not a government service. Messages entered here are redacted locally before transmission and are never persisted or logged. Guidance combines deterministic rules with optional AI context (or reviewed static emergency instructions) and does not replace official bank, legal, or law-enforcement advice.
            </p>
            <a
              href="#privacy"
              className="mt-2 inline-block text-xs font-semibold text-[#172B45] underline underline-offset-2 hover:text-[#27866F]"
            >
              Read privacy commitments
            </a>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#172B45]">
              Official Reporting Links
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs text-[#697586]">
              <li>
                <span className="font-semibold text-[#172B45]">Helpline 1930:</span>{" "}
                National Financial Cyber Crime Helpline
              </li>
              <li>
                <a
                  href="https://www.cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#27866F] hover:underline"
                >
                  <span>cybercrime.gov.in — Report Cyber Crime</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://sancharsaathi.gov.in/sfc/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#27866F] hover:underline"
                >
                  <span>sancharsaathi.gov.in/sfc — Chakshu Fraud Reporting</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-[#697586]">
          <span>SCAMSHIELD AI · Hybrid Privacy &amp; Scam Triage</span>
          <span>Always verify independently via official apps and portals.</span>
        </div>
      </div>
    </footer>
  );
}
