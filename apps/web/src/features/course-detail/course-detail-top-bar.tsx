import { ArrowLeft, User } from "lucide-react";
import type { CourseDetailStrings } from "./strings.types";

interface CourseDetailTopBarProps {
  onProfileClick?: () => void;
  onBack?: () => void;
  t: CourseDetailStrings;
}

export function CourseDetailTopBar({
  onProfileClick,
  onBack,
  t,
}: CourseDetailTopBarProps) {
  return (
    <>
      {/* MOBILE TOP BAR (< 640px) */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 sm:hidden">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={t.backAria}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <h1 className="text-lg font-bold text-[var(--nl-text-main)] truncate">
            {t.mobilePageTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {onProfileClick ? (
            <button
              type="button"
              onClick={onProfileClick}
              aria-label={t.profileAria}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--nl-primary)] text-white shadow-xs transition hover:bg-[var(--nl-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)] focus-visible:ring-offset-2"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </header>

      {/* DESKTOP & TABLET TOP BAR (>= 640px) */}
      <header className="hidden h-16 shrink-0 items-center justify-between gap-2 border-b border-[var(--nl-border)] bg-[var(--nl-surface)] px-6 sm:flex lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="hidden xl:inline-flex items-center rounded-full bg-[var(--nl-surface-muted)] px-3.5 py-1.5 text-sm font-semibold text-[var(--nl-text-secondary)]">
            {t.topContextPill}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onProfileClick ? (
            <button
              type="button"
              onClick={onProfileClick}
              aria-label={t.profileAria}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--nl-primary)] text-white shadow-xs transition hover:bg-[var(--nl-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)] focus-visible:ring-offset-2"
            >
              <User className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </header>
    </>
  );
}
