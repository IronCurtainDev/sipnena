import { Link } from "@tanstack/react-router";
import { ShieldCheck, X } from "lucide-react";
import { pickLocalized, useCoursesStore } from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";

interface AssignCourseDialogProps {
  lang: AppLanguage;
  courseId: string;
  open: boolean;
  onClose: () => void;
  onAssigned: (msg: string) => void;
}

export function AssignCourseDialog({
  lang,
  courseId,
  open,
  onClose,
}: AssignCourseDialogProps) {
  const extra = BUILDER_EXTRA_COPY[lang];
  const { store } = useCoursesStore();

  if (!open) return null;

  const targetCourse = store.courses.find((c) => c.id === courseId);
  const targetCourseTitle = targetCourse
    ? pickLocalized(targetCourse.title, lang)
    : "this course";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-course-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-xs sm:items-center"
    >
      <div className="w-full max-w-lg space-y-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2
              id="assign-course-title"
              className="flex items-center gap-2 text-xl font-bold text-[var(--sn-text-main)]"
            >
              <ShieldCheck className="h-5 w-5 text-[var(--sn-primary)]" />
              <span>{extra.assignDialogTitle}</span>
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-[var(--sn-primary)]">
              Course: {targetCourseTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--sn-border)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-[var(--sn-text-secondary)]">
          Approve requests and grant or revoke access on the Students page for
          this course. Keep management in one place.
        </p>

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 rounded-xl border border-[var(--sn-border)] px-4 text-sm font-bold"
          >
            {extra.stepBack}
          </button>
          <Link
            to="/teacher/courses/$courseId/students"
            params={{ courseId }}
            onClick={onClose}
            className="inline-flex min-h-12 items-center rounded-xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white"
          >
            Open Students
          </Link>
        </div>
      </div>
    </div>
  );
}
