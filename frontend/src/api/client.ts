import { ENV } from "../config/env";
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  ApiErrorEnvelope,
  ApiErrorFieldDetail,
  HealthResponse,
} from "../types/api";

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: ApiErrorFieldDetail[] | null;

  constructor(
    message: string,
    code = "REQUEST_FAILED",
    status = 0,
    details?: ApiErrorFieldDetail[] | null,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${ENV.apiBaseUrl}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });

    const contentType = response.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const body = isJson ? await response.json() : null;

    if (!response.ok) {
      const envelope = body as ApiErrorEnvelope | null;
      if (envelope?.error) {
        throw new ApiClientError(
          envelope.error.message,
          envelope.error.code,
          response.status,
          envelope.error.details,
        );
      }
      throw new ApiClientError(
        `Backend returned HTTP ${response.status}`,
        `HTTP_${response.status}`,
        response.status,
      );
    }

    return body as T;
  } catch (err) {
    if (err instanceof ApiClientError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiClientError(
        "Request timed out while contacting the backend.",
        "REQUEST_TIMEOUT",
        408,
      );
    }
    throw new ApiClientError(
      "Unable to reach the SCAMSHIELD AI backend. Ensure FastAPI is running.",
      "NETWORK_ERROR",
      0,
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function fetchHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>("/api/health", { method: "GET" });
}

export function submitAnalysis(payload: AnalyzeRequest): Promise<AnalyzeResponse> {
  return requestJson<AnalyzeResponse>("/api/analyze", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
