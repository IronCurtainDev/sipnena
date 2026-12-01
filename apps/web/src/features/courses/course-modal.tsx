import { Play, Send, X } from "lucide-react";
import type { AppLanguage } from "@/lib/language";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import {
  CourseAccessIcon,
  getAccessPresentation,
} from "./course-access-status";
import type { CourseItem } from "./mock-data";
import type { CourseStrings } from "./strings.types";

interface CourseModalProps {
  course: CourseItem | null;
  lang: AppLanguage;
  onClose: () => void;
  onBeginLesson: (course: CourseItem) => void;
  onRequestAccess: (course: CourseItem) => void;
  t: CourseStrings;
}

export function CourseModal({
  course,
  lang,
  onClose,
  onBeginLesson,
  onRequestAccess,
  t,
}: CourseModalProps) {
  if (!course) return null;

  const extra = CATALOG_EXTRA_COPY[lang];
  const access = getAccessPresentation(course, extra);
  const title = course.title ?? "";
  const desc = course.desc ?? "";
  const unitText =
    course.unitLabel ?? t[course.unitKey as keyof CourseStrings] ?? "";
  const mediumDesktop =
    course.mediumDesktopLabel ??
    t[`${course.mediumBadgeKey}Desktop` as keyof CourseStrings] ??
    "";

  const canRequestHere =
    !course.hasAccess &&
    course.requestStatus !== "pending" &&
    course.requestStatus !== "rejected";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-xs sm:items-center"
    >
      <div className="w-full max-w-lg space-y-5 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="mb-2 inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              {unitText}
            </span>
            <h2
              id="course-modal-title"
              className="text-lg font-bold leading-snug text-[var(--sn-text-main)]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modalCloseBtn}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition hover:bg-[var(--sn-surface-muted)] hover:text-[var(--sn-text-main)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <p className="text-base leading-relaxed text-[var(--sn-text-secondary)]">
          {desc}
        </p>

        <dl className="grid grid-cols-3 gap-3 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-3.5 text-sm">
          <div>
            <dt className="text-[var(--sn-text-muted)]">
              {t.modalTeacherLabel}
            </dt>
            <dd className="mt-0.5 line-clamp-2 font-bold text-[var(--sn-text-main)]">
              {course.teacher || "Teacher"}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--sn-text-muted)]">
              {t.modalDurationLabel}
            </dt>
            <dd className="mt-0.5 font-bold text-[var(--sn-text-main)]">
              {course.lessonsCount} {t.lessonsWord} ({course.hours} {t.hrsWord})
            </dd>
          </div>
          <div>
            <dt className="text-[var(--sn-text-muted)]">
              {t.modalMediumLabel}
            </dt>
            <dd className="mt-0.5 font-bold text-[var(--sn-text-main)]">
              {mediumDesktop}
            </dd>
          </div>
        </dl>

        <div
          className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold ${access.badgeCls}`}
        >
          <CourseAccessIcon kind={access.kind} className="h-4 w-4 shrink-0" />
          <span>{access.summary}</span>
        </div>

        <div className="flex flex-col-reverse items-center justify-end gap-3 pt-1 sm:flex-row">
          <button
            type="button"
            onClick={() => onBeginLesson(course)}
            className="min-h-[48px] w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-5 text-sm font-bold text-[var(--sn-primary)] transition hover:bg-[var(--sn-olive)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] sm:w-auto"
          >
            {extra.viewCourseBtn}
          </button>

          {course.hasAccess ? (
            <button
              type="button"
              onClick={() => onBeginLesson(course)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary)] px-6 text-base font-semibold text-white transition hover:bg-[var(--sn-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] sm:w-auto"
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              <span>{extra.openCourseBtn}</span>
            </button>
          ) : canRequestHere ? (
            <button
              type="button"
              onClick={() => onRequestAccess(course)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary)] px-6 text-base font-semibold text-white transition hover:bg-[var(--sn-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] sm:w-auto"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {course.studentSignedIn
                  ? extra.askAccessBtn
                  : extra.signInToAskBtn}
              </span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
