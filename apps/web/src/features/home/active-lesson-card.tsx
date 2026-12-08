import { Clock, FlaskConical, Play } from "lucide-react";
import { CourseCoverIllustration } from "@/features/courses/course-illustrations";
import {
  useStudentCourse,
  useStudentEnrollments,
  useStudentProgress,
} from "@/features/student/use-student-courses";
import { youtubePosterUrl } from "@/lib/youtube";
import { HOME_STRINGS } from "./strings";

interface ActiveLessonCardProps {
  onContinue: (courseId?: string, lessonId?: string) => void;
}

function lessonVideoPoster(
  items: Array<Record<string, unknown>> | undefined,
): string | undefined {
  for (const item of items ?? []) {
    if (item.type !== "video" || typeof item.url !== "string") continue;
    const poster = youtubePosterUrl(item.url);
    if (poster) return poster;
  }
  return undefined;
}

export function ActiveLessonCard({ onContinue }: ActiveLessonCardProps) {
  const t = HOME_STRINGS;
  const enrollments = useStudentEnrollments();
  const firstEnrollment = enrollments.data?.data?.[0];
  const courseId = firstEnrollment?.courseId ?? "";
  const courseQuery = useStudentCourse(courseId || undefined);
  const progressQuery = useStudentProgress(courseId || null);
  const course = courseQuery.data;
  const completedSet = new Set(
    (progressQuery.data?.data ?? [])
      .filter((row) => row.status === "completed")
      .map((row) => row.lessonId),
  );
  const lessons = [...(course?.lessons ?? [])].sort(
    (a, b) => a.order - b.order,
  );
  const nextLesson = lessons.find((l) => !completedSet.has(l.id)) ?? lessons[0];
  const completed = completedSet.size;
  const total = lessons.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  if (!firstEnrollment || !course || !nextLesson) return null;

  const previewUrl =
    course.coverImageUrl ?? lessonVideoPoster(nextLesson.items) ?? undefined;
  const lessonTitleText = nextLesson.title;
  const courseTitleText = course.title;
  const gradeBadge = `Grade ${course.grade}`;
  const progressText =
    total > 0 ? `${pct}% (${completed}/${total})` : t.percentCompleted;
  const lessonCountText =
    total > 0 ? `${completed}/${total} ${t.lessonsWord}` : t.lessonsFraction;

  return (
    <section aria-labelledby="pickup-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2
            id="pickup-heading"
            className="text-sm font-bold leading-normal text-[var(--nl-text-main)]"
          >
            {t.pickUpLabel}
          </h2>
          <span className="hidden rounded-full bg-[var(--nl-surface-selected)] px-2.5 py-0.5 text-xs font-semibold text-[var(--nl-primary)] sm:inline-block">
            {gradeBadge}
          </span>
        </div>

        <span className="text-xs font-semibold text-[var(--nl-primary)] sm:hidden">
          {gradeBadge}
        </span>
        <div className="hidden items-center gap-1.5 text-xs font-medium text-[var(--nl-text-muted)] sm:flex">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.lastOpenedLabel}</span>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] shadow-sm">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-4">
          <div className="flex items-start gap-3.5 sm:hidden">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--nl-border)]">
              <CourseCoverIllustration
                courseId={course.id}
                coverImageUrl={previewUrl}
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nl-border)] bg-[var(--nl-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-primary)]">
                <FlaskConical
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{course.subject}</span>
              </div>
              <h3 className="line-clamp-2 text-base font-bold leading-normal text-[var(--nl-text-main)]">
                {lessonTitleText}
              </h3>
              <p className="line-clamp-2 text-xs text-[var(--nl-text-secondary)]">
                {courseTitleText}
              </p>
            </div>
          </div>

          <div className="hidden w-48 shrink-0 overflow-hidden rounded-xl border border-[var(--nl-border)] sm:block lg:w-56">
            <div className="aspect-[16/10] w-full">
              <CourseCoverIllustration
                courseId={course.id}
                coverImageUrl={previewUrl}
              />
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="hidden space-y-1 sm:block">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nl-border)] bg-[var(--nl-olive)] px-3 py-0.5 text-xs font-bold text-[var(--nl-primary)]">
                <FlaskConical
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{course.subject}</span>
              </div>
              <h3 className="line-clamp-2 text-xl font-bold leading-normal text-[var(--nl-text-main)]">
                {lessonTitleText}
              </h3>
              <p className="line-clamp-2 text-sm font-medium text-[var(--nl-text-secondary)]">
                {courseTitleText}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-bold text-[var(--nl-text-main)]">
                  {progressText}
                </span>
                <span className="rounded-md bg-[var(--nl-surface-selected)] px-2 py-0.5 text-xs font-semibold text-[var(--nl-primary)]">
                  {lessonCountText}
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={progressText}
                className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--nl-surface-muted)]"
              >
                <div
                  className="sn-progress h-full rounded-full bg-[var(--nl-primary)]"
                  data-progress={String(pct)}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onContinue(courseId, nextLesson.id)}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--nl-primary)] px-6 text-sm font-bold text-[var(--nl-cream)] shadow-sm transition hover:bg-[var(--nl-primary-hover)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)] sm:w-auto sm:text-base"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{t.continueLessonBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
