import { useState } from "react";
import { Check, Copy, Lock, Share2 } from "lucide-react";
import type { RiskLevel } from "../../types/triage";
import { buildSafeFamilyWarning } from "../../utils/familyWarning";

interface ShareWarningCardProps {
  scamCategory: string;
  riskLevel: RiskLevel;
}

export function ShareWarningCard({ scamCategory, riskLevel }: ShareWarningCardProps) {
  const [copied, setCopied] = useState(false);
  const warningText = buildSafeFamilyWarning(scamCategory, riskLevel);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(warningText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback copy if clipboard permissions are restricted
      const textarea = document.createElement("textarea");
      textarea.value = warningText;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "SCAMSHIELD AI — Family Safety Warning",
          text: warningText,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    await handleCopy();
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#27866F]">
            Section 8 · Share Warning
          </span>
          <h4 className="mt-0.5 text-sm font-bold text-[#172B45]">
            Warn family or friends safely
          </h4>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#697586] ring-1 ring-slate-200">
          <Lock className="h-3 w-3 text-[#27866F]" aria-hidden="true" />
          <span>Excludes your message &amp; personal details</span>
        </span>
      </div>

      <p className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-[#172B45]">
        {warningText}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#172B45] transition hover:bg-slate-50"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#27866F]" aria-hidden="true" />
              <span>Copied safely</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Warning</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#172B45] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f395b]"
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Share with Family</span>
        </button>
      </div>
    </div>
  );
}
