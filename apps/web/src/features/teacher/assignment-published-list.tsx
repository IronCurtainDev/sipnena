import { BellRing } from "lucide-react";
import {
  countSubmissionsForLesson,
  enrolledStudentIdsForCourse,
  getAssignmentItem,
  isAssignmentOverdue,
  missingStudentsForLesson,
  pickLocalized,
  sendDeadlineReminder,
  type Course,
  type CourseStoreState,
  type Lesson,
} from "@/data/courses";
import { formatGrade } from "@/lib/i18n-common";
import type { AssignCopy } from "./assignment-copy";

interface PublishedRow {
  lesson: Lesson;
  course: Course;
  item: NonNullable<ReturnType<typeof getAssignmentItem>>;
}

interface AssignmentPublishedListProps {
  store: CourseStoreState;
  rows: PublishedRow[];
  selectedLessonId: string | null;
  t: AssignCopy;
  emptyLabel: string;
  onSelect: (lessonId: string) => void;
  onOpenMarking: (lessonId: string) => void;
  onToast?: (msg: string) => void;
}

export function AssignmentPublishedList({
  store,
  rows,
  selectedLessonId,
  t,
  emptyLabel,
  onSelect,
  onOpenMarking,
  onToast,
}: AssignmentPublishedListProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center text-base text-[var(--nl-text-muted)]">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {rows.map(({ lesson, course, item }) => {
        const counts = countSubmissionsForLesson(store, lesson.id);
        const expected = enrolledStudentIdsForCourse(store, course.id).length;
        const missing = missingStudentsForLesson(store, lesson.id, course.id);
        const selected = selectedLessonId === lesson.id;
        const overdue = isAssignmentOverdue(item.dueAt);

        return (
          <article
            key={lesson.id}
            className="space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => onSelect(selected ? "" : lesson.id)}
                className="min-w-0 flex-1 text-left"
              >
                <h2 className="text-lg font-bold text-[var(--nl-primary)]">
                  {pickLocalized(lesson.title)}
                </h2>
                <p className="mt-1 text-sm text-[var(--nl-text-muted)]">
                  {formatGrade("en", course.grade)} ·{" "}
                  {pickLocalized(course.title)}
                </p>
                <p className="mt-2 flex flex-wrap gap-3 text-xs font-semibold text-[var(--nl-text-secondary)]">
                  <span>
                    {t.marksLabel}: {item.maxScore ?? 10}
                  </span>
                  {item.dueAt ? (
                    <span className={overdue ? "text-amber-800" : undefined}>
                      {t.dueLabel}: {item.dueAt.slice(0, 10)}
                      {overdue ? ` · ${t.overdue}` : ""}
                    </span>
                  ) : null}
                  <span>
                    {t.submittedCount}: {counts.submitted}
                    {expected > 0 ? ` / ${expected}` : ""}
                  </span>
                  <span>
                    {t.pendingMarkCount}: {counts.pendingMark}
                  </span>
                </p>
              </button>
              <button
                type="button"
                onClick={() => onOpenMarking(lesson.id)}
                className="inline-flex min-h-10 items-center rounded-xl border border-[var(--nl-border)] px-3 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
              >
                {t.viewSubmissions}
              </button>
            </div>

            {selected ? (
              <div className="space-y-3 border-t border-[var(--nl-border)] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-[var(--nl-text-muted)]">
                      {t.missingHeading}
                    </p>
                    {overdue && missing.length > 0 ? (
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
                        System auto-notified
                      </span>
                    ) : null}
                  </div>
                  {missing.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        const sent = sendDeadlineReminder({
                          studentIds: missing.map((s) => s.id),
                          courseId: course.id,
                          lessonId: lesson.id,
                          lessonTitle: pickLocalized(lesson.title),
                          courseTitle: pickLocalized(course.title),
                          dueAt: item.dueAt,
                          notifyParent: true,
                        });
                        if (sent > 0) {
                          onToast?.(
                            `Reminder sent to ${sent} missing student${sent === 1 ? "" : "s"} and linked parents.`,
                          );
                        }
                      }}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--nl-primary)] px-3 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)]"
                    >
                      <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Notify missing ({missing.length})</span>
                    </button>
                  ) : null}
                </div>
                {missing.length === 0 ? (
                  <p className="text-sm text-[var(--nl-text-secondary)]">
                    {t.noMissing}
                  </p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {missing.map((stu) => (
                      <li
                        key={stu.id}
                        className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-950"
                      >
                        {stu.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
