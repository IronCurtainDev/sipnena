import { Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, ChevronRight, LogIn } from "lucide-react";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import type { CourseStrings } from "./strings.types";

interface CourseHeroProps {
  t: CourseStrings;
  courseCount: number;
  unlockedCount: number;
  pendingCount: number;
  studentSignedIn: boolean;
}

export function CourseHero({
  t,
  courseCount,
  unlockedCount,
  pendingCount,
  studentSignedIn,
}: CourseHeroProps) {
  const extra = CATALOG_EXTRA_COPY;
  return (
    <section
      aria-label={t.breadcrumbCurrent}
      className="flex flex-col gap-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-olive)] text-[var(--nl-primary)]"
        >
          <BookOpen className="h-6 w-6" />
        </span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-extrabold leading-normal text-[var(--nl-text-main)] sm:text-2xl">
              {t.breadcrumbCurrent}
            </h2>
            <span className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-primary)]">
              {courseCount}{" "}
              {courseCount === 1 ? t.courseSingularWord : t.coursesWord}
            </span>
          </div>
          <p className="text-base text-[var(--nl-text-secondary)]">
            {studentSignedIn
              ? extra.heroSummarySignedIn(unlockedCount, pendingCount)
              : extra.heroSummarySignedOut}
          </p>
        </div>
      </div>

      {!studentSignedIn ? (
        <Link
          to="/login"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white transition duration-200 hover:bg-[var(--nl-primary-hover)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <LogIn className="h-4 w-4" />
          <span>{extra.signInToAskBtn}</span>
        </Link>
      ) : null}
    </section>
  );
}

interface BreadcrumbTrustRowProps {
  t: CourseStrings;
}

export function BreadcrumbTrustRow({ t }: BreadcrumbTrustRowProps) {
  const navigate = useNavigate();

  return (
    <nav
      aria-label="Breadcrumb"
      className="hidden items-center gap-2 text-base sm:flex"
    >
      <button
        type="button"
        onClick={() => void navigate({ to: "/student" })}
        className="min-h-[44px] rounded-lg px-2 font-medium text-[var(--nl-text-secondary)] transition hover:text-[var(--nl-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
      >
        {t.breadcrumbRoot}
      </button>
      <ChevronRight
        className="h-5 w-5 text-[var(--nl-text-muted)]"
        aria-hidden="true"
      />
      <span className="font-bold text-[var(--nl-text-main)]">
        {t.breadcrumbCurrent}
      </span>
    </nav>
  );
}
