import { Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, ChevronRight, LogIn } from "lucide-react";
import type { AppLanguage } from "@/lib/language";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import type { CourseStrings } from "./strings.types";

interface CourseHeroProps {
  lang: AppLanguage;
  t: CourseStrings;
  courseCount: number;
  unlockedCount: number;
  pendingCount: number;
  studentSignedIn: boolean;
}

export function CourseHero({
  lang,
  t,
  courseCount,
  unlockedCount,
  pendingCount,
  studentSignedIn,
}: CourseHeroProps) {
  const extra = CATALOG_EXTRA_COPY[lang];
  return (
    <section
      aria-label={t.breadcrumbCurrent}
      className="flex flex-col gap-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--sn-olive)] text-[var(--sn-primary)]"
        >
          <BookOpen className="h-6 w-6" />
        </span>
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-extrabold leading-normal text-[var(--sn-text-main)] sm:text-2xl">
              {t.breadcrumbCurrent}
            </h2>
            <span className="rounded-xl border border-[var(--sn-border)] bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
              {courseCount}{" "}
              {courseCount === 1 ? t.courseSingularWord : t.coursesWord}
            </span>
          </div>
          <p className="text-base text-[var(--sn-text-secondary)]">
            {studentSignedIn
              ? extra.heroSummarySignedIn(unlockedCount, pendingCount)
              : extra.heroSummarySignedOut}
          </p>
        </div>
      </div>

      {!studentSignedIn ? (
        <Link
          to="/login"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white transition duration-200 hover:bg-[var(--sn-primary-hover)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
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
        onClick={() => void navigate({ to: "/home" })}
        className="min-h-[44px] rounded-lg px-2 font-medium text-[var(--sn-text-secondary)] transition hover:text-[var(--sn-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
      >
        {t.breadcrumbRoot}
      </button>
      <ChevronRight
        className="h-5 w-5 text-[var(--sn-text-muted)]"
        aria-hidden="true"
      />
      <span className="font-bold text-[var(--sn-text-main)]">
        {t.breadcrumbCurrent}
      </span>
    </nav>
  );
}
