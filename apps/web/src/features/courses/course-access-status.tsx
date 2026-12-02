import { CheckCircle2, Clock, Lock, XCircle } from "lucide-react";
import type { CatalogExtraCopy } from "./catalog-copy";
import type { CourseItem } from "./mock-data";

export type CourseAccessKind = "unlocked" | "pending" | "rejected" | "locked";

export function getAccessPresentation(
  course: CourseItem,
  extra: CatalogExtraCopy,
) {
  if (course.isPublic) {
    return {
      badge: extra.publicBadge,
      summary: extra.publicSummary,
      cta: course.hasAccess ? extra.openCourseBtn : extra.publicStartBtn,
      badgeCls: "border-emerald-200 bg-emerald-50 text-emerald-800",
      ctaCls:
        "bg-[var(--sn-primary)] text-[var(--sn-cream)] hover:bg-[var(--sn-primary-hover)]",
      kind: (course.hasAccess ? "unlocked" : "locked") as CourseAccessKind,
    };
  }
  if (course.hasAccess) {
    return {
      badge: extra.unlockedBadge,
      summary: extra.approvedSummary,
      cta: extra.openCourseBtn,
      badgeCls: "border-emerald-200 bg-emerald-50 text-emerald-800",
      ctaCls:
        "bg-[var(--sn-primary)] text-[var(--sn-cream)] hover:bg-[var(--sn-primary-hover)]",
      kind: "unlocked" as const,
    };
  }
  if (course.requestStatus === "pending") {
    return {
      badge: extra.pendingBadge,
      summary: extra.pendingSummary,
      cta: extra.viewCourseBtn,
      badgeCls: "border-amber-300 bg-amber-50 text-amber-900",
      ctaCls:
        "border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100",
      kind: "pending" as const,
    };
  }
  if (course.requestStatus === "rejected") {
    return {
      badge: extra.rejectedBadge,
      summary: extra.rejectedSummary,
      cta: extra.viewCourseBtn,
      badgeCls: "border-red-200 bg-red-50 text-red-700",
      ctaCls:
        "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-main)]",
      kind: "rejected" as const,
    };
  }
  return {
    badge: extra.lockedBadge,
    summary: extra.lockedSummary,
    cta: course.studentSignedIn ? extra.askAccessBtn : extra.signInToAskBtn,
    badgeCls:
      "border-[var(--sn-border)] bg-[var(--sn-olive)] text-[var(--sn-primary)]",
    ctaCls:
      "bg-[var(--sn-primary)] text-[var(--sn-cream)] hover:bg-[var(--sn-primary-hover)]",
    kind: "locked" as const,
  };
}

export function CourseAccessIcon({
  kind,
  className = "h-3.5 w-3.5",
}: {
  kind: CourseAccessKind;
  className?: string;
}) {
  if (kind === "unlocked") return <CheckCircle2 className={className} />;
  if (kind === "pending") return <Clock className={className} />;
  if (kind === "rejected") return <XCircle className={className} />;
  return <Lock className={className} />;
}
