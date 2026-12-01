import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { resolveActiveStudentId, useCoursesStore } from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import { EmptyCoursesIllustration } from "./empty-illustration";
import type { CourseStrings } from "./strings.types";

interface EmptyCatalogViewProps {
  lang: AppLanguage;
  t: CourseStrings;
  kind: "none" | "filtered";
  onResetFilters?: () => void;
}

export function EmptyCatalogView({
  lang,
  t,
  kind,
  onResetFilters,
}: EmptyCatalogViewProps) {
  const isFiltered = kind === "filtered";
  const extra = CATALOG_EXTRA_COPY[lang];
  const { store } = useCoursesStore();
  const studentId = resolveActiveStudentId(store.activeStudentId);
  return (
    <section
      aria-labelledby="empty-catalog-heading"
      className="w-full space-y-5 rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 text-center sm:p-10"
    >
      <EmptyCoursesIllustration />
      <div className="space-y-2">
        <h2
          id="empty-catalog-heading"
          className="text-xl font-bold tracking-tight text-[var(--sn-text-main)] sm:text-2xl"
        >
          {isFiltered ? t.emptyFilterTitleDesktop : extra.emptyNoPublishedTitle}
        </h2>
        <p className="text-base text-[var(--sn-text-secondary)]">
          {isFiltered ? t.emptyFilterDescDesktop : extra.emptyNoPublishedDesc}
        </p>
      </div>
      {isFiltered && onResetFilters ? (
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary)] px-6 text-base font-semibold text-white"
        >
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          {t.resetFiltersDesktopBtn}
        </button>
      ) : !studentId ? (
        <Link
          to="/login"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary)] px-6 text-base font-semibold text-white"
        >
          {extra.signInToAskBtn}
        </Link>
      ) : null}
    </section>
  );
}
