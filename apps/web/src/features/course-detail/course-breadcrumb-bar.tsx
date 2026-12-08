import { ArrowLeft, Bookmark, ChevronRight, Home, Share2 } from "lucide-react";
import type { CourseDetailStrings } from "./strings.types";

interface CourseBreadcrumbBarProps {
  t: CourseDetailStrings;
  courseTitle: string;
  subjectLabel: string;
  isSaved: boolean;
  onBackToCourses: () => void;
  onShare: () => void;
  onToggleSave: () => void;
}

export function CourseBreadcrumbBar({
  t,
  courseTitle,
  subjectLabel,
  isSaved,
  onBackToCourses,
  onShare,
  onToggleSave,
}: CourseBreadcrumbBarProps) {
  return (
    <>
      {/* MOBILE ACTION BAR: BACK, SHARE, SAVE (< 640px) */}
      <div className="-mt-1 flex items-center justify-between sm:hidden">
        <button
          type="button"
          onClick={onBackToCourses}
          aria-label={t.backAria}
          className="flex h-12 w-12 -ml-2 items-center justify-center rounded-full text-[var(--nl-text-main)] transition hover:bg-slate-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
        >
          <ArrowLeft className="h-6 w-6" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onShare}
            aria-label={t.shareAria}
            className="flex h-12 w-12 items-center justify-center rounded-full text-[var(--nl-text-secondary)] transition hover:bg-slate-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
          >
            <Share2 className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? t.savedAria : t.saveAria}
            aria-pressed={isSaved}
            className={`flex h-12 w-12 items-center justify-center rounded-full transition hover:bg-slate-200/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)] ${
              isSaved
                ? "text-[var(--nl-primary)]"
                : "text-[var(--nl-text-secondary)]"
            }`}
          >
            <Bookmark
              className={`h-6 w-6 ${isSaved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* DESKTOP & TABLET BREADCRUMB ROW (>= 640px) */}
      <div className="hidden flex-wrap items-center justify-between gap-3 sm:flex">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm font-medium"
        >
          <button
            type="button"
            onClick={onBackToCourses}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-[var(--nl-text-muted)] transition hover:text-[var(--nl-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{t.breadcrumbCourses}</span>
          </button>

          <ChevronRight className="h-4 w-4 text-slate-400" aria-hidden="true" />

          {subjectLabel ? (
            <>
              <button
                type="button"
                onClick={onBackToCourses}
                className="min-h-[44px] rounded-lg px-2 text-[var(--nl-text-muted)] transition hover:text-[var(--nl-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
              >
                {subjectLabel}
              </button>
              <ChevronRight
                className="h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
            </>
          ) : null}

          <span className="max-w-[280px] truncate font-bold text-[var(--nl-text-main)]">
            {courseTitle || t.breadcrumbCourses}
          </span>
        </nav>

        <button
          type="button"
          onClick={onBackToCourses}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-[var(--nl-primary)] transition hover:bg-[var(--nl-olive)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.breadcrumbCourses}</span>
        </button>
      </div>
    </>
  );
}
