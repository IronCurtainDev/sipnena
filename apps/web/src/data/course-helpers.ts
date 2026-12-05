import type { Lang, Localized, PublishStatus } from "./course-types";

/** Collapse legacy Localized maps or pass through plain strings. */
export function pickLocalized(
  value: Localized | string | undefined,
  _lang?: Lang,
  fallback = "",
): string {
  if (!value) return fallback;
  if (typeof value === "string") return value || fallback;
  return value.en?.trim() || value.si?.trim() || value.ta?.trim() || fallback;
}

/** Identity helper kept so call sites can migrate off Localized gradually. */
export function makeLocalized(text: string): string {
  return text;
}

export function isReleasedToStudent(
  item: { status: PublishStatus; releaseAt?: string },
  nowMs = Date.now(),
): boolean {
  if (item.status === "published") return true;
  if (item.status === "scheduled" && item.releaseAt) {
    const t = Date.parse(item.releaseAt);
    return Number.isFinite(t) && t <= nowMs;
  }
  return false;
}
