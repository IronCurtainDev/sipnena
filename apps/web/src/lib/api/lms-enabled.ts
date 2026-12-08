import { redirect } from "@tanstack/react-router";
import { apiClient } from "./client";

let cached: boolean | undefined;

/** Public config flag; cached for the page lifetime. */
export async function fetchLmsEnabled(): Promise<boolean> {
  if (cached !== undefined) return cached;
  const response = await apiClient.api.config.$get();
  if (!response.ok) {
    // Fail open for staging/local if config is briefly unavailable.
    cached = true;
    return cached;
  }
  const data = await response.json();
  cached = data.lmsEnabled !== false;
  return cached;
}

/** Redirects to the pre-launch page when production LMS is closed. */
export async function requireLmsEnabled() {
  if (!(await fetchLmsEnabled())) {
    throw redirect({ to: "/coming-soon", replace: true });
  }
}
