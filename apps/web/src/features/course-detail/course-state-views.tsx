import { Link } from "@tanstack/react-router";
import { AlertCircle, Inbox, Lock, RefreshCw } from "lucide-react";
import type { CourseDetailStrings } from "./strings.types";

interface CourseStateViewsProps {
  demoState: "loading" | "error" | "empty" | "locked";
  onRetry: () => void;
  t: CourseDetailStrings;
}

export function CourseStateViews({
  demoState,
  onRetry,
  t,
}: CourseStateViewsProps) {
  if (demoState === "loading") {
    return (
      <div
        aria-busy="true"
        className="grid animate-pulse grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
      >
        <div className="space-y-6">
          <div className="h-56 rounded-2xl border border-[var(--nl-border)] bg-white" />
          <div className="h-44 rounded-2xl border border-[var(--nl-border)] bg-white" />
          <div className="h-64 rounded-2xl border border-[var(--nl-border)] bg-white" />
        </div>
        <div className="hidden h-96 rounded-2xl border border-[var(--nl-border)] bg-white lg:block" />
      </div>
    );
  }

  if (demoState === "error") {
    return (
      <div
        role="alert"
        className="mx-auto my-8 max-w-md space-y-4 rounded-2xl border border-orange-300 bg-orange-50 p-6 text-center text-orange-900"
      >
        <AlertCircle className="mx-auto h-8 w-8" aria-hidden="true" />
        <h1 className="text-xl font-bold">{t.errorTitle}</h1>
        <p className="text-base">{t.errorDesc}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[var(--nl-primary)] px-6 font-semibold text-white transition hover:bg-[var(--nl-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
        >
          <RefreshCw className="h-5 w-5" aria-hidden="true" />
          <span>{t.retryBtn}</span>
        </button>
      </div>
    );
  }

  if (demoState === "locked") {
    return (
      <div className="mx-auto my-8 max-w-md space-y-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center">
        <Lock
          className="mx-auto h-8 w-8 text-[var(--nl-primary)]"
          aria-hidden="true"
        />
        <h1 className="text-xl font-bold text-[var(--nl-text-main)]">
          Course Access Required
        </h1>
        <p className="text-base text-[var(--nl-text-secondary)]">
          Only students who have been granted permission by the teacher can view
          and work on this course.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-white"
          >
            Back to My Courses
          </button>
          <Link
            to="/login"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--nl-border)] px-5 text-sm font-bold text-[var(--nl-text-main)]"
          >
            Student Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto my-8 max-w-md space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center">
      <Inbox
        className="mx-auto h-8 w-8 text-[var(--nl-text-muted)]"
        aria-hidden="true"
      />
      <h1 className="text-xl font-bold text-[var(--nl-text-main)]">
        {t.emptyTitle}
      </h1>
      <p className="text-base text-[var(--nl-text-secondary)]">{t.emptyDesc}</p>
    </div>
  );
}
