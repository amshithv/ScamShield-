import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Info,
  LifeBuoy,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import {
  CLICKED_LINK_BRANCHES,
  EMERGENCY_WORKFLOWS,
} from "../../data/emergencyWorkflows";
import type {
  ClickedLinkSubChoice,
  EmergencyWorkflowId,
} from "../../types/triage";

interface EmergencySectionProps {
  selectedWorkflowId: EmergencyWorkflowId;
  onSelectWorkflow: (workflowId: EmergencyWorkflowId) => void;
  onGoToAnalyser: () => void;
}

const TRACK_BADGE: Record<
  "prevent" | "protect" | "respond",
  { label: string; className: string }
> = {
  prevent: {
    label: "PREVENT",
    className: "bg-[#27866F]/12 text-[#1B5E4E] border-[#27866F]/30",
  },
  protect: {
    label: "PROTECT",
    className: "bg-[#E8A23A]/15 text-[#7A4E08] border-[#E8A23A]/40",
  },
  respond: {
    label: "RESPOND · URGENT",
    className: "bg-[#D9534F]/14 text-[#9C2B27] border-[#D9534F]/35",
  },
};

export function EmergencySection({
  selectedWorkflowId,
  onSelectWorkflow,
  onGoToAnalyser,
}: EmergencySectionProps) {
  const [clickedLinkSubChoice, setClickedLinkSubChoice] =
    useState<ClickedLinkSubChoice>("opened_only");
  const [checkedEvidence, setCheckedEvidence] = useState<Record<string, boolean>>({});

  const activeWorkflow =
    EMERGENCY_WORKFLOWS.find((w) => w.id === selectedWorkflowId) ??
    EMERGENCY_WORKFLOWS[0];

  const isAlreadyPaid = activeWorkflow.id === "already_paid";
  const isClickedLink = activeWorkflow.id === "clicked_link";
  const clickedBranch = CLICKED_LINK_BRANCHES[clickedLinkSubChoice];

  const displayFirstHeadline = isClickedLink
    ? clickedBranch.firstActionHeadline
    : activeWorkflow.firstActionHeadline;
  const displayFirstDetail = isClickedLink
    ? clickedBranch.firstActionDetail
    : activeWorkflow.firstActionDetail;
  const displaySteps = isClickedLink
    ? clickedBranch.steps
    : activeWorkflow.orderedSteps;

  function toggleEvidenceItem(item: string) {
    setCheckedEvidence((prev) => ({ ...prev, [item]: !prev[item] }));
  }

  return (
    <section
      id="emergency"
      aria-label="Contextual protection and emergency response"
      className="border-t border-slate-200/80 bg-[#F7F8FA] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#172B45]/15 bg-[#F7F8FA] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#172B45]">
                <LifeBuoy className="h-3.5 w-3.5 text-[#D9534F]" aria-hidden="true" />
                <span>PROTECT &amp; RESPOND · Guided Support</span>
              </div>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#172B45] sm:text-3xl">
                What happened so far?
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#697586] sm:text-base">
                Already clicked a link, shared information, or made a payment? Take a slow breath and choose the option that best describes your situation.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F7F8FA] px-4 py-3 text-xs text-[#697586]">
              <div className="flex items-center gap-2 font-semibold text-[#172B45]">
                <PhoneCall className="h-3.5 w-3.5 text-[#D9534F]" aria-hidden="true" />
                <span>India Cyber Fraud Helpline: 1930</span>
              </div>
              <span className="mt-0.5 block">
                Reviewed static safety guidance (not AI-generated).
              </span>
            </div>
          </div>

          {/* 6 Selectable Situation Options */}
          <div className="mt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#697586]">
              Choose one of the 6 situations below
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EMERGENCY_WORKFLOWS.map((workflow) => {
                const isSelected = workflow.id === activeWorkflow.id;
                const badge = TRACK_BADGE[workflow.track];
                return (
                  <button
                    key={workflow.id}
                    type="button"
                    onClick={() => onSelectWorkflow(workflow.id)}
                    aria-pressed={isSelected}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? workflow.id === "already_paid"
                          ? "border-[#D9534F] bg-[#D9534F]/5 ring-1 ring-[#D9534F]"
                          : "border-[#172B45] bg-[#172B45]/4 ring-1 ring-[#172B45]"
                        : "border-slate-200 bg-[#F7F8FA]/60 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#697586]">
                          OPTION {workflow.optionNumber}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-bold leading-snug text-[#172B45]">
                        {workflow.optionLabel}
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#697586]">
                      {workflow.shortDescription}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Guided Workflow Panel */}
          <div
            key={activeWorkflow.id}
            className={`animate-fade-in mt-7 space-y-5 rounded-2xl border p-5 sm:p-6 ${
              isAlreadyPaid
                ? "border-[#D9534F]/45 bg-[#D9534F]/4"
                : "border-slate-200 bg-[#F7F8FA]/60"
            }`}
          >
            {/* Prominent Emergency Header for Workflow 4 */}
            {isAlreadyPaid && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9534F]/35 bg-white px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle
                    className="h-5 w-5 shrink-0 text-[#D9534F]"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#B4332F]">
                      Emergency Response Panel · Golden Hour
                    </span>
                    <p className="text-xs text-[#697586]">
                      Acting quickly helps banks and cyber cells flag transactions, though recovery cannot be promised.
                    </p>
                  </div>
                </div>
                <a
                  href="https://www.cybercrime.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9534F] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#c34541]"
                >
                  <span>Open cybercrime.gov.in</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}

            {/* Sub-question for Workflow 2: Clicked a link */}
            {isClickedLink && (
              <div className="rounded-xl border border-[#E8A23A]/45 bg-white p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A4E08]">
                  Follow-up check · Tell us what happened after clicking
                </h4>
                <p className="mt-1 text-sm font-semibold text-[#172B45]">
                  Did you enter any information or download an application?
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {(
                    Object.keys(CLICKED_LINK_BRANCHES) as ClickedLinkSubChoice[]
                  ).map((branchKey) => {
                    const branch = CLICKED_LINK_BRANCHES[branchKey];
                    const selected = clickedLinkSubChoice === branchKey;
                    return (
                      <button
                        key={branchKey}
                        type="button"
                        onClick={() => setClickedLinkSubChoice(branchKey)}
                        aria-pressed={selected}
                        className={`rounded-xl border p-3 text-left text-xs font-medium transition ${
                          selected
                            ? "border-[#172B45] bg-[#172B45] text-white"
                            : "border-slate-200 bg-[#F7F8FA] text-[#172B45] hover:border-slate-300"
                        }`}
                      >
                        {branch.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Prominent First Action */}
            <div
              className={`rounded-2xl border p-5 text-white shadow-sm ${
                isAlreadyPaid
                  ? "border-[#9C2B27] bg-[#172B45]"
                  : "border-[#172B45] bg-[#172B45]"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                    activeWorkflow.urgency === "immediate"
                      ? "bg-[#D9534F] text-white"
                      : activeWorkflow.urgency === "caution"
                        ? "bg-[#E8A23A] text-[#172B45]"
                        : "bg-[#27866F] text-white"
                  }`}
                >
                  First Action · Do This Now
                </span>
              </div>
              <p className="mt-3 text-base font-bold leading-snug sm:text-lg">
                {displayFirstHeadline}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {displayFirstDetail}
              </p>

              {isClickedLink && clickedBranch.escalateTo && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectWorkflow(clickedBranch.escalateTo!.workflowId)
                  }
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#172B45] transition hover:bg-slate-100"
                >
                  <span>{clickedBranch.escalateTo.buttonLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              {activeWorkflow.id === "only_received" && (
                <button
                  type="button"
                  onClick={onGoToAnalyser}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#172B45] transition hover:bg-slate-100"
                >
                  <span>Check the message in the Analyser</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Ordered Steps & What to Avoid / Verify */}
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#27866F]/30 bg-white p-5">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 text-[#27866F]"
                    aria-hidden="true"
                  />
                  <h4 className="text-sm font-bold text-[#172B45]">
                    {isAlreadyPaid
                      ? "Prioritised Emergency Steps (1–5)"
                      : "Step-by-step guidance"}
                  </h4>
                </div>
                <ol className="mt-3.5 space-y-3">
                  {displaySteps.map((step, idx) => (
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

              <div className="space-y-5">
                <div className="rounded-2xl border border-[#D9534F]/30 bg-white p-5">
                  <div className="flex items-center gap-2 text-[#B4332F]">
                    <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <h4 className="text-sm font-bold">What to avoid</h4>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {activeWorkflow.doNotDo.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm leading-relaxed text-[#172B45]"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9534F]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center gap-2 text-[#172B45]">
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-[#27866F]"
                      aria-hidden="true"
                    />
                    <h4 className="text-sm font-bold">
                      Independent verification
                    </h4>
                  </div>
                  <ul className="mt-2.5 space-y-2">
                    {activeWorkflow.verificationGuidance.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#697586]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#27866F]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Interactive Evidence Checklist + No-Recovery-Promise Disclaimer for Workflow 4 */}
            {activeWorkflow.evidenceChecklist && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2 text-[#172B45]">
                  <ClipboardCheck
                    className="h-4 w-4 text-[#27866F]"
                    aria-hidden="true"
                  />
                  <h4 className="text-sm font-bold">
                    Evidence &amp; Acknowledgement Checklist
                  </h4>
                </div>
                <p className="mt-1 text-xs text-[#697586]">
                  Keep these details ready when calling 1930, reporting on cybercrime.gov.in, or contacting your bank (kept only in memory on this page).
                </p>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {activeWorkflow.evidenceChecklist.map((item) => {
                    const checked = Boolean(checkedEvidence[item]);
                    return (
                      <label
                        key={item}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                          checked
                            ? "border-[#27866F]/40 bg-[#27866F]/6 text-[#172B45]"
                            : "border-slate-200 bg-[#F7F8FA]/70 text-[#172B45]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEvidenceItem(item)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#27866F] focus:ring-[#27866F]"
                        />
                        <span className={checked ? "line-through opacity-80" : ""}>
                          {item}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {activeWorkflow.recoveryDisclaimer && (
              <div className="rounded-xl border border-[#E8A23A]/45 bg-[#E8A23A]/12 px-4 py-3 text-xs leading-relaxed text-[#6E4506]">
                <strong className="text-[#172B45]">No guarantee of recovery: </strong>
                {activeWorkflow.recoveryDisclaimer}
              </div>
            )}

            {/* Official Channels */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h4 className="text-sm font-bold text-[#172B45]">
                Verified Official Channels
              </h4>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {activeWorkflow.reportingOptions.map((opt) => (
                  <div
                    key={opt.id}
                    className="rounded-xl border border-slate-200 bg-[#F7F8FA]/80 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#172B45]">
                        {opt.name}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-[#697586] ring-1 ring-slate-200">
                        {opt.channelType}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#27866F]">
                      {opt.href ? (
                        <a
                          href={opt.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 underline decoration-[#27866F]/40 underline-offset-2 hover:text-[#172B45]"
                        >
                          <span>{opt.contactValue}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span>{opt.contactValue}</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#697586]">
                      {opt.whenToUse}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Clear Non-Government Service Disclosure */}
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-relaxed text-[#697586]">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[#172B45]"
                aria-hidden="true"
              />
              <span>
                <strong className="text-[#172B45]">
                  SCAMSHIELD AI is not a government service:
                </strong>{" "}
                We are an independent educational and triage tool, not affiliated with the Government of India, I4C, DoT, RBI, or any bank or police department. For official action or emergencies, always contact{" "}
                <strong className="text-[#172B45]">1930</strong>,{" "}
                <strong className="text-[#172B45]">https://www.cybercrime.gov.in/</strong>,{" "}
                <strong className="text-[#172B45]">112</strong>, or your bank directly.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
