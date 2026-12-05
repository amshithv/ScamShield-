/** Frontend environment configuration (public, non-secret values only). */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const ENV = {
  apiBaseUrl: rawBaseUrl ? rawBaseUrl.replace(/\/+$/, "") : "http://localhost:8000",
} as const;
