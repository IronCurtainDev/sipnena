import { Bookmark, Clock, Play, Send, Star } from "lucide-react";
import type { AppLanguage } from "@/lib/language";
import { CATALOG_EXTRA_COPY } from "./catalog-copy";
import {
  CourseAccessIcon,
  getAccessPresentation,
} from "./course-access-status";
import { CourseCoverIllustration } from "./course-illustrations";
import type { CourseItem } from "./mock-data";
import type { CourseStrings } from "./strings.types";

interface CourseCardProps {
  course: CourseItem;
  lang: AppLanguage;
  isSaved: boolean;
  onToggleSave: (id: string, title: string) => void;
  onOpenModal: (course: CourseItem) => void;
  onPrimaryAction: (course: CourseItem) => void;
  t: CourseStrings;
}

export function CourseCard({
  course,
  lang,
  isSaved,
  onToggleSave,
  onOpenModal,
  onPrimaryAction,
  t,
}: CourseCardProps) {
  const extra = CATALOG_EXTRA_COPY[lang];
  const access = getAccessPresentation(course, extra);
  const mobileTitle = course.title ?? "";
  const desktopTitle = course.title ?? mobileTitle;
  const courseDesc = course.desc ?? "";
  const mediumText =
    course.mediumLabel ?? t[course.mediumBadgeKey as keyof CourseStrings] ?? "";
  const mediumDesktopText =
    course.mediumDesktopLabel ??
    t[`${course.mediumBadgeKey}Desktop` as keyof CourseStrings] ??
    mediumText;
  const unitText =
    course.unitLabel ?? t[course.unitKey as keyof CourseStrings] ?? "";

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] shadow-xs transition duration-200 hover:border-[var(--sn-border-selected)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100">
      {/* MOBILE HORIZONTAL COURSE CARD (< 640px) */}
      <div className="flex sm:hidden">
        <div className="w-1.5 shrink-0 bg-[var(--sn-primary)]" />

        <div className="min-w-0 flex-1 space-y-3 p-4">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => onOpenModal(course)}
              className="relative h-24 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-[var(--sn-border)] text-left focus:outline-none"
            >
              <CourseCoverIllustration
                courseId={course.id}
                coverImageUrl={course.coverImageUrl}
              />
              <span className="absolute bottom-1 right-1 rounded bg-slate-900/90 px-1.5 py-0.5 text-xs font-bold text-white">
                {course.videosCount} {t.vidShort}
              </span>
            </button>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-start justify-between gap-1">
                <button
                  type="button"
                  onClick={() => onOpenModal(course)}
                  className="line-clamp-2 cursor-pointer text-left text-base font-bold leading-snug text-[var(--sn-text-main)] hover:text-[var(--sn-primary)] focus:outline-none"
                >
                  {mobileTitle}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSave(course.id, mobileTitle)}
                  aria-label={isSaved ? t.savedCourseAria : t.saveCourseAria}
                  aria-pressed={isSaved}
                  className={`-mr-2 -mt-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] ${
                    isSaved ? "text-[var(--sn-primary)]" : "text-slate-400"
                  }`}
                >
                  <Bookmark
                    className={`h-6 w-6 ${isSaved ? "fill-current" : ""}`}
                  />
                </button>
              </div>

              <p className="truncate text-sm text-[var(--sn-text-muted)]">
                {course.teacher ? `${t.byPrefix} ${course.teacher} · ` : ""}
                {course.lessonsCount} {t.lessonsWord}
              </p>

              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${access.badgeCls}`}
              >
                <CourseAccessIcon kind={access.kind} />
                <span>{access.badge}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <span className="rounded-lg bg-[var(--sn-surface-muted)] px-3 py-1 text-xs font-bold text-[var(--sn-text-secondary)]">
              {t.gradePrefix} {course.grade} · {mediumText}
            </span>

            <button
              type="button"
              onClick={() => onPrimaryAction(course)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-sm font-bold transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] ${access.ctaCls}`}
            >
              {access.kind === "locked" && course.studentSignedIn ? (
                <Send className="h-3.5 w-3.5" />
              ) : null}
              <span>{access.cta}</span>
            </button>
          </div>
        </div>
      </div>

      {/* DESKTOP & TABLET VERTICAL COURSE CARD (>= 640px) */}
      <div className="hidden flex-1 flex-col justify-between sm:flex">
        <div>
          <div className="relative h-36 w-full overflow-hidden border-b border-[var(--sn-border)]">
            <CourseCoverIllustration
              courseId={course.id}
              coverImageUrl={course.coverImageUrl}
            />

            <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5 pr-12">
              <span className="rounded-md border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2.5 py-1 text-xs font-bold text-[var(--sn-primary)]">
                {t.gradePrefix} {course.grade}
              </span>
              <span className="rounded-md border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--sn-text-main)]">
                {mediumDesktopText}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-bold ${access.badgeCls}`}
              >
                <CourseAccessIcon kind={access.kind} />
                <span>{access.badge}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(course.id, desktopTitle)}
              aria-label={isSaved ? t.savedCourseAria : t.saveCourseAria}
              aria-pressed={isSaved}
              className={`absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--sn-border)] bg-[var(--sn-surface)] transition hover:bg-[var(--sn-olive)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] ${
                isSaved
                  ? "text-[var(--sn-primary)]"
                  : "text-[var(--sn-text-muted)]"
              }`}
            >
              <Bookmark
                className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`}
              />
            </button>

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[var(--sn-text-main)]/90 px-3.5 py-1.5 text-sm font-medium text-[var(--sn-cream)]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {course.hours} {t.hrsWord}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Play className="h-4 w-4" aria-hidden="true" />
                {course.unitsCount ?? 1} {extra.unitsWord} ·{" "}
                {course.lessonsCount} {t.lessonsWord}
              </span>
            </div>
          </div>

          <div className="space-y-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[var(--sn-primary)]">
              <span>{unitText}</span>
              {course.hasAccess &&
              course.progressPercent &&
              course.progressPercent > 0 ? (
                <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
                  {course.progressPercent}% {extra.completedWord}
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => onOpenModal(course)}
              className="line-clamp-2 cursor-pointer text-left text-lg font-bold leading-snug text-[var(--sn-text-main)] hover:text-[var(--sn-primary)] focus:outline-none"
            >
              {desktopTitle}
            </button>

            <p className="line-clamp-2 text-sm leading-normal text-[var(--sn-text-secondary)]">
              {courseDesc}
            </p>

            {course.teacher ? (
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${course.avatarClass}`}
                  >
                    {course.teacherInitials}
                  </span>
                  <span className="truncate text-sm font-medium text-[var(--sn-text-secondary)]">
                    {course.teacher}
                  </span>
                </div>

                {course.rating ? (
                  <div className="inline-flex shrink-0 items-center gap-1 text-sm">
                    <Star
                      className="h-4 w-4 fill-amber-400 text-amber-600"
                      aria-hidden="true"
                    />
                    <span className="font-bold text-[var(--sn-text-main)]">
                      {course.rating}
                    </span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--sn-border)] px-4 py-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[var(--sn-text-muted)]">
              {extra.permissionStatusLabel}
            </div>
            <div className="truncate text-sm font-bold text-[var(--sn-primary)]">
              {access.summary}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onPrimaryAction(course)}
            className={`inline-flex min-h-[46px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-sm font-bold transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] ${access.ctaCls}`}
          >
            {access.kind === "locked" && course.studentSignedIn ? (
              <Send className="h-4 w-4" />
            ) : null}
            <span>{access.cta}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
