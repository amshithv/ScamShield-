import { type FormEvent, type RefObject } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eraser,
  EyeOff,
  Loader2,
  Lock,
  SearchCheck,
  ShieldAlert,
} from "lucide-react";
import type { ApiErrorFieldDetail } from "../../types/api";
import type { ClientRedactionResult } from "../../utils/sensitiveCheck";
import { defangTextUrls } from "../../utils/sensitiveCheck";
import { ErrorBanner } from "../ErrorBanner";

interface MessageAnalyserProps {
  textareaRef: RefObject<HTMLTextAreaElement>;
  message: string;
  redaction: ClientRedactionResult;
  confirmedRedaction: boolean;
  maxChars?: number;
  loading: boolean;
  error: {
    title?: string;
    code?: string;
    message: string;
    details?: ApiErrorFieldDetail[] | null;
    retryable?: boolean;
  } | null;
  onMessageChange: (nextValue: string) => void;
  onConfirmChange: (checked: boolean) => void;
  onClear: () => void;
  onAnalyse: () => void;
  onRetry: () => void;
  onDismissError: () => void;
}

export function MessageAnalyser({
  textareaRef,
  message,
  redaction,
  confirmedRedaction,
  maxChars = 4000,
  loading,
  error,
  onMessageChange,
  onConfirmChange,
  onClear,
  onAnalyse,
  onRetry,
  onDismissError,
}: MessageAnalyserProps) {
  const charCount = message.length;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAnalyse();
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#27866F]">
            PREVENT · Message Analyser
          </span>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#172B45] sm:text-2xl">
            Paste a suspicious SMS or WhatsApp message
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#27866F]/35 bg-[#27866F]/10 px-3 py-1 text-xs font-semibold text-[#1B5E4E]">
          Hybrid AI + Rules · Automatic Rules-Based Fallback
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-[#E8A23A]/45 bg-[#E8A23A]/10 px-4 py-3 text-xs leading-relaxed text-[#6E4506]">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B87712]" aria-hidden="true" />
          <div>
            <strong className="font-semibold text-[#172B45]">
              Sensitive-data warning:
            </strong>{" "}
            Do not rely solely on automation—remove OTPs, UPI PINs, CVVs, card/bank account numbers, Aadhaar, PAN, passwords, and personal phone numbers where possible.
            {redaction.wasModified && (
              <span className="mt-1 block font-semibold text-[#9C2B27]">
                Sensitive items detected &amp; masked locally:{" "}
                {redaction.entitiesMasked
                  .map((e) => `${e.label} (${e.count})`)
                  .join(", ")}
                . The original text will NOT be transmitted.
              </span>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="scam-message-input"
              className="text-sm font-medium text-[#172B45]"
            >
              Suspicious message text
            </label>
            <span
              aria-live="polite"
              className={`font-mono text-xs tabular-nums ${
                charCount > maxChars ? "font-semibold text-[#D9534F]" : "text-[#697586]"
              }`}
            >
              {charCount.toLocaleString()} / {maxChars.toLocaleString()} characters
            </span>
          </div>

          <textarea
            ref={textareaRef}
            id="scam-message-input"
            rows={5}
            maxLength={maxChars}
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Example: Your OTP is 483921. Your account will be blocked. Click bit.ly/kyc-now..."
            className="w-full rounded-xl border border-slate-300 bg-[#F7F8FA]/60 px-4 py-3 text-sm leading-relaxed text-[#172B45] placeholder-[#697586]/80 transition focus:border-[#172B45] focus:bg-white focus:outline-none"
          />
        </div>

        {message.trim().length > 0 && (
          <div
            aria-label="Redacted transmission preview"
            className="rounded-xl border border-slate-200 bg-[#F7F8FA] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#172B45]">
                <EyeOff className="h-3.5 w-3.5 text-[#27866F]" aria-hidden="true" />
                <span>Redacted Preview (only this text is transmitted)</span>
              </div>
              {redaction.wasModified ? (
                <span className="rounded-full bg-[#27866F]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B5E4E]">
                  Sensitive values masked with [REDACTED]
                </span>
              ) : (
                <span className="text-[11px] text-[#697586]">
                  No patterned secrets detected
                </span>
              )}
            </div>

            <p className="mt-2 whitespace-pre-wrap break-words rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#172B45]">
              {defangTextUrls(redaction.redactedText)}
            </p>

            <p className="mt-2 text-[11px] leading-relaxed text-[#697586]">
              Automated redaction may not catch everything (such as unusual names, addresses, or unformatted secrets). Please verify the preview before confirming.
            </p>

            <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-[#172B45]">
              <input
                type="checkbox"
                checked={confirmedRedaction}
                onChange={(e) => onConfirmChange(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#172B45] focus:ring-[#172B45]"
              />
              <span className="leading-relaxed">
                <strong className="font-semibold">Confirm analysis:</strong>{" "}
                I have reviewed the redacted preview above and confirm that only this redacted text should be analysed.
              </span>
            </label>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-[#697586]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#27866F]" aria-hidden="true" />
            <span>
              Zero storage: Never saved in browser storage, backend database, or server logs.
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:shrink-0">
            <button
              type="button"
              onClick={onClear}
              disabled={loading || message.length === 0}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#172B45] transition hover:bg-[#F7F8FA] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial"
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#172B45] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1f395b] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-initial"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analysing redacted text...</span>
                </>
              ) : confirmedRedaction ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  <span>Confirm &amp; Analyse</span>
                </>
              ) : (
                <>
                  <SearchCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Confirm &amp; Analyse</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="mt-4">
          <ErrorBanner
            title={error.title}
            code={error.code}
            message={error.message}
            details={error.details}
            onRetry={error.retryable ? onRetry : undefined}
            onDismiss={onDismissError}
          />
        </div>
      )}

      {loading && (
        <div
          aria-live="polite"
          className="mt-5 rounded-xl border border-slate-200 bg-[#F7F8FA] p-4"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#172B45]">
            <AlertCircle className="h-4 w-4 animate-pulse text-[#27866F]" aria-hidden="true" />
            <span>
              Sending redacted text to FastAPI · Running deterministic rules and contextual AI analysis...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
