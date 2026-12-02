import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ExternalLink,
  FileText,
  MessageCircle,
  MessageCircleQuestion,
  Play,
} from "lucide-react";
import type { CourseAccessRequestStatus } from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import type { CourseDetailData } from "./mock-data";
import type { CourseDetailStrings } from "./strings.types";
import type { CourseResume } from "./use-course-resume";

interface CoursePurchaseSidebarProps {
  course: CourseDetailData;
  lang: AppLanguage;
  t: CourseDetailStrings;
  hasAccess: boolean;
  studentSignedIn: boolean;
  requestStatus: CourseAccessRequestStatus | null;
  resume: CourseResume | null;
  onRequestAccess: () => void;
  onWatchPreview: () => void;
  onStartLearning: () => void;
  onContactDesk: () => void;
}

function resumeProgressText(resume: CourseResume, t: CourseDetailStrings) {
  if (resume.total === 0) return "";
  if (resume.completed >= resume.total) return t.resumeAllDoneLabel;
  if (!resume.lessonTitle) return "";
  return t.resumeUpNextLabel.replace("{title}", resume.lessonTitle);
}

export function CoursePurchaseSidebar({
  course,
  lang,
  t,
  hasAccess,
  studentSignedIn,
  requestStatus,
  resume,
  onRequestAccess,
  onWatchPreview,
  onStartLearning,
  onContactDesk,
}: CoursePurchaseSidebarProps) {
  return (
    <aside
      aria-label="Course enrollment and parent options"
      className="hidden sm:flex sm:flex-col lg:sticky lg:top-5 lg:h-[calc(100svh-2.5rem)]"
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)]">
        <div className="shrink-0">
          {course.coverImageUrl ? (
            <img
              src={course.coverImageUrl}
              alt=""
              className="aspect-[16/9] w-full object-cover"
            />
          ) : (
            <div
              className="flex aspect-[16/9] w-full items-center justify-center bg-[var(--sn-surface-muted)] text-sm font-semibold text-[var(--sn-text-muted)]"
              aria-hidden="true"
            >
              {course.title ?? "SipNena"}
            </div>
          )}
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-bold text-[var(--sn-text-main)]">
                {course.priceCurrent}
              </span>
              {course.priceOriginal ? (
                <span className="text-base text-[var(--sn-text-muted)] line-through">
                  {course.priceOriginal}
                </span>
              ) : null}
            </div>

            {course.discountLabel ? (
              <span className="rounded-lg bg-[var(--sn-olive)] px-2.5 py-1 text-xs font-bold text-[var(--sn-primary)]">
                {course.discountLabel}
              </span>
            ) : null}
          </div>

          <p className="text-sm leading-normal text-[var(--sn-text-muted)]">
            {hasAccess && resume
              ? t.resumeProgressLabel
                  .replace("{completed}", String(resume.completed))
                  .replace("{total}", String(resume.total))
              : t.accessSubtitleDesktop}
          </p>

          <div className="space-y-2.5">
            {hasAccess ? (
              <>
                <button
                  type="button"
                  onClick={onStartLearning}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary)] px-5 text-base font-bold text-[var(--sn-cream)] transition hover:bg-[var(--sn-primary-hover)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
                >
                  <span>
                    {resume?.started
                      ? t.continueLearningBtn
                      : t.startFirstLessonBtn}
                  </span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>

                {resume ? (
                  <p className="text-xs leading-normal text-[var(--sn-text-muted)]">
                    {resumeProgressText(resume, t)}
                  </p>
                ) : null}

                {course.modules.some((m) =>
                  m.lessons.some((l) => l.isFreePreview),
                ) ? (
                  <button
                    type="button"
                    onClick={onWatchPreview}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm font-bold text-[var(--sn-text-main)] transition hover:bg-[var(--sn-olive)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
                  >
                    <Play
                      className="h-4 w-4 text-[var(--sn-primary)]"
                      aria-hidden="true"
                    />
                    <span>{t.watch2FreeBtn}</span>
                  </button>
                ) : null}
              </>
            ) : !studentSignedIn ? (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                <p className="font-bold">
                  {course.isPublic
                    ? "Free Public Course"
                    : "Student Sign In Required"}
                </p>
                <p className="leading-relaxed text-amber-900">
                  {course.isPublic
                    ? "Create a free student account to start this course right away."
                    : `Log in as a student to request access from ${
                        course.instructor.name || "the course teacher"
                      }.`}
                </p>
                <Link
                  to={course.isPublic ? "/signup" : "/login"}
                  className="inline-flex min-h-[40px] w-full items-center justify-center rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white"
                >
                  {course.isPublic
                    ? "Create Student Account"
                    : "Student Sign In"}
                </Link>
              </div>
            ) : requestStatus === "pending" ? (
              <div className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                <p className="font-bold">
                  Access Requested · Pending Teacher Approval
                </p>
                <p className="leading-relaxed text-amber-900">
                  Waiting for {course.instructor.name || "the teacher"} to grant
                  you permission to access and watch this course.
                </p>
              </div>
            ) : requestStatus === "rejected" ? (
              <div className="space-y-1 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
                <p className="font-bold">Access Request Rejected</p>
                <p className="leading-relaxed text-red-800">
                  The course teacher declined your access request, so you cannot
                  enroll in or watch this course.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onRequestAccess}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary)] px-5 text-sm font-bold text-[var(--sn-cream)] transition hover:bg-[var(--sn-primary-hover)]"
                >
                  <span>Ask Teacher for Access</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <p className="text-xs text-[var(--sn-text-muted)]">
                  Once {course.instructor.name || "the teacher"} approves your
                  request, you can open and watch all lessons.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/courses/$courseId/materials"
                params={{ courseId: course.id }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-sage)]"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>
                  {lang === "si"
                    ? "පාඨමාලා ටියුට්"
                    : lang === "ta"
                      ? "பாடக் குறிப்புகள்"
                      : "Course Tutes"}
                </span>
              </Link>
              <Link
                to="/courses/$courseId/qa"
                params={{ courseId: course.id }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-sage)]"
              >
                <MessageCircleQuestion className="h-3.5 w-3.5" />
                <span>
                  {lang === "si"
                    ? "පාඨමාලා Q&A"
                    : lang === "ta"
                      ? "பாடக் கேள்விகள்"
                      : "Course Q&A"}
                </span>
              </Link>
            </div>
          </div>

          {course.inclusions.length > 0 ? (
            <ul className="space-y-2.5 border-t border-[var(--sn-border)] pt-4 text-sm text-[var(--sn-text-secondary)]">
              {course.inclusions.map((inc) => {
                const Icon = inc.icon;
                return (
                  <li key={inc.id} className="flex items-start gap-2.5">
                    <Icon
                      className="mt-0.5 h-5 w-5 shrink-0 text-[var(--sn-primary)]"
                      aria-hidden="true"
                    />
                    <span className="leading-normal">{t[inc.id]}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          <div className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)] p-4">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sn-surface)] text-[var(--sn-primary)]"
              >
                <MessageCircle className="h-5 w-5" />
              </span>
              <div className="space-y-1">
                <h3 className="text-base font-bold leading-normal text-[var(--sn-text-main)]">
                  {t.helpTitle}
                </h3>
                <p className="text-sm leading-normal text-[var(--sn-text-secondary)]">
                  {t.helpDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onContactDesk}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-bold text-[var(--sn-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
            >
              <span>{t.contactDeskBtn}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
