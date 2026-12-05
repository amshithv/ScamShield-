import { AlertTriangle, RotateCcw, X } from "lucide-react";
import type { ApiErrorFieldDetail } from "../types/api";

interface ErrorBannerProps {
  title?: string;
  code?: string;
  message: string;
  details?: ApiErrorFieldDetail[] | null;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorBanner({
  title = "Unable to complete request",
  code,
  message,
  details,
  onRetry,
  onDismiss,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-[#D9534F]/40 bg-[#D9534F]/8 p-4 text-[#172B45] shadow-2xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#D9534F]"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm">
            <div className="flex flex-wrap items-center gap-2 font-semibold text-[#9C2B27]">
              <span>{title}</span>
              {code && (
                <span className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-[#9C2B27] ring-1 ring-[#D9534F]/30">
                  {code}
                </span>
              )}
            </div>
            <p className="text-[#172B45]">{message}</p>
            {details && details.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#697586]">
                {details.map((item, idx) => (
                  <li key={`${item.field}-${idx}`}>
                    <span className="font-mono text-[#172B45]">
                      {item.field || "input"}
                    </span>
                    : {item.message}
                  </li>
                ))}
              </ul>
            )}

            {onRetry && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9534F]/35 bg-white px-3 py-1.5 text-xs font-semibold text-[#9C2B27] transition hover:bg-[#D9534F]/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry Analysis</span>
                </button>
              </div>
            )}
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="rounded-lg p-1 text-[#697586] transition hover:bg-white hover:text-[#172B45]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
