import { redirect } from "@tanstack/react-router";
import { apiKeyHeaders } from "./key";

let cached: boolean | undefined;

/** Public config flag; cached for the page lifetime. */
export async function fetchLmsEnabled(): Promise<boolean> {
  if (cached !== undefined) return cached;
  try {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost";
    const response = await fetch(`${origin}/api/config`, {
      headers: apiKeyHeaders,
    });
    if (!response.ok) {
      cached = true;
      return cached;
    }
    const data = (await response.json()) as { lmsEnabled?: boolean };
    cached = data.lmsEnabled !== false;
    return cached;
  } catch {
    cached = true;
    return cached;
  }
}

/** Redirects to the pre-launch page when production LMS is closed. */
export async function requireLmsEnabled() {
  if (!(await fetchLmsEnabled())) {
    throw redirect({ to: "/coming-soon", replace: true });
  }
}

/** Test helper to clear the in-memory cache between cases. */
export function resetLmsEnabledCache() {
  cached = undefined;
}
