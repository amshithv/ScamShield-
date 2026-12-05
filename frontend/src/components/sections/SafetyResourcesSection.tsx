import { BookOpen, ExternalLink, PhoneCall } from "lucide-react";
import { OFFICIAL_REPORTING_CHANNELS, SAFETY_CATEGORY_GUIDES } from "../../data/previewData";

export function SafetyResourcesSection() {
  return (
    <section
      id="safety-resources"
      className="border-t border-slate-200/80 bg-[#F7F8FA] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#172B45]">
            Safety Resources
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
            Common scam patterns &amp; verified Indian channels
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#697586] sm:text-base">
            Quick reference for the five most frequent consumer fraud categories and official reporting portals.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SAFETY_CATEGORY_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-center gap-2 text-[#172B45]">
                  <BookOpen className="h-4 w-4 text-[#27866F]" aria-hidden="true" />
                  <h3 className="text-sm font-semibold">{guide.title}</h3>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#697586]">
                  <strong className="text-[#172B45]">Common red flags:</strong> {guide.redFlags}
                </p>
              </div>
              <div className="mt-4 rounded-xl bg-[#27866F]/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#1B5E4E]">
                <strong>Golden rule:</strong> {guide.safeRule}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-4 w-4 text-[#172B45]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[#172B45]">
              Official Verification &amp; Reporting Channels (India)
            </h3>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {OFFICIAL_REPORTING_CHANNELS.map((channel) => (
              <div
                key={channel.id}
                className="rounded-xl border border-slate-200 bg-[#F7F8FA]/70 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#172B45]">
                    {channel.name}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#697586] ring-1 ring-slate-200">
                    {channel.channelType}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-[#27866F]">
                  {channel.href ? (
                    <a
                      href={channel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline decoration-[#27866F]/40 underline-offset-2 hover:text-[#172B45]"
                    >
                      <span>{channel.contactValue}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span>{channel.contactValue}</span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#697586]">
                  {channel.whenToUse}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
