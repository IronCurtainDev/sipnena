import { useParams } from "@tanstack/react-router";

function readStringKey(raw: unknown, key: string): string | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const candidate = (raw as Record<string, unknown>)[key];
  return typeof candidate === "string" && candidate.length > 0
    ? candidate
    : undefined;
}

/** Reads an optional non-empty string route parameter from the active router match. */
export function useOptionalRouteParam(key: string): string | undefined {
  return readStringKey(useParams({ strict: false }), key);
}
