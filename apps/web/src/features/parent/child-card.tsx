import { Link } from "@tanstack/react-router";
import type { StudentAccount } from "@/data/courses";
import type { GuardianRelationship } from "@/data/parent-guardian-links";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { ParentChildStats } from "./child-stats";
import type { ParentCopy } from "./strings";

interface ChildCardProps {
  child: StudentAccount;
  relationship: GuardianRelationship;
  stats: ParentChildStats;
  coGuardianCount?: number;
  copy: ParentCopy;
}

export function ParentChildCard({
  child,
  relationship,
  stats,
  coGuardianCount = 0,
  copy,
}: ChildCardProps) {
  return (
    <Link
      to="/parent/child/$studentId"
      params={{ studentId: child.id }}
      data-testid={`parent-child-card-${child.id}`}
      className="group block rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs transition-all hover:border-[var(--sn-primary)] hover:shadow-md"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--sn-primary)] text-lg font-bold text-white">
          {child.avatarInitials}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-extrabold text-[var(--sn-text-main)] group-hover:underline">
            {child.name}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-[var(--sn-text-secondary)]">
              {formatGrade("en", child.grade)}
              {child.grade >= 10 ? copy.olBadge : ""}
              {" · "}
              {formatMedium("en", child.medium)}
            </p>
            <span className="inline-flex items-center rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-[var(--sn-primary)]">
              {copy.relationship[relationship]}
            </span>
            {stats.overdueCount > 0 ? (
              <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
                {stats.overdueCount} overdue
              </span>
            ) : null}
            {coGuardianCount > 0 ? (
              <span className="inline-flex items-center rounded-full bg-[var(--sn-surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-text-secondary)]">
                +{coGuardianCount}{" "}
                {coGuardianCount === 1 ? "other guardian" : "other guardians"}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[var(--sn-border)] pt-6">
        <div>
          <div className="text-2xl font-black text-[var(--sn-text-main)]">
            {stats.enrolledCourses}
          </div>
          <div className="mt-1 text-xs font-bold text-[var(--sn-text-secondary)]">
            {copy.coursesLabel}
          </div>
        </div>
        <div>
          <div className="text-2xl font-black text-[var(--sn-text-main)]">
            {stats.lessonsCompleted}
          </div>
          <div className="mt-1 text-xs font-bold text-[var(--sn-text-secondary)]">
            {copy.completedLabel}
          </div>
        </div>
        <div>
          <div className="text-2xl font-black text-[var(--sn-text-main)]">
            {stats.quizAttempts}
          </div>
          <div className="mt-1 text-xs font-bold text-[var(--sn-text-secondary)]">
            {copy.quizzesLabel}
          </div>
        </div>
      </div>
    </Link>
  );
}
