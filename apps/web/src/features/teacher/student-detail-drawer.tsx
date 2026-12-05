import { useState } from "react";
import { BellRing, X } from "lucide-react";
import {
  getCompletedLessonIds,
  getStudentDeadlineItems,
  getStudentQuizAttempts,
  isQuizAttemptPassed,
  pickLocalized,
  sendDeadlineReminder,
  type CourseStoreState,
  type StudentAccount,
} from "@/data/courses";

interface StudentDetailDrawerProps {
  student: StudentAccount | null;
  store: CourseStoreState;
  onClose: () => void;
}

export function StudentDetailDrawer({
  student,
  store,
  onClose,
}: StudentDetailDrawerProps) {
  const [remindedId, setRemindedId] = useState<string | null>(null);
  if (!student) return null;

  const completedIds = new Set(getCompletedLessonIds(store, student.id));
  const completedLessons = store.lessons.filter((l) => completedIds.has(l.id));
  const deadlineItems = getStudentDeadlineItems(store, student.id);
  const attempts = getStudentQuizAttempts(store, student.id);
  const submissions = store.submissions.filter(
    (s) => s.studentId === student.id,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-detail-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
    >
      <div className="h-full w-full max-w-md space-y-5 overflow-y-auto bg-[var(--sn-surface)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              id="student-detail-title"
              className="text-xl font-extrabold text-[var(--sn-primary)]"
            >
              {student.name}
            </h2>
            <p className="text-sm text-[var(--sn-text-muted)]">
              Grade {student.grade} · {student.medium.toUpperCase()} ·{" "}
              {student.xp ?? 0} XP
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

        {deadlineItems.length > 0 ? (
          <section className="space-y-2">
            <h3 className="text-sm font-bold uppercase text-[var(--sn-text-muted)]">
              Deadlines ({deadlineItems.length})
            </h3>
            <ul className="space-y-2 text-sm">
              {deadlineItems.map((item) => {
                const pending =
                  item.status === "overdue" ||
                  item.status === "due-soon" ||
                  item.status === "upcoming";
                const badgeCls =
                  item.status === "overdue"
                    ? "bg-rose-100 text-rose-900"
                    : item.status === "completed-on-time"
                      ? "bg-emerald-100 text-emerald-900"
                      : item.status === "completed-late"
                        ? "bg-amber-100 text-amber-950"
                        : "bg-slate-100 text-slate-700";
                const label =
                  item.status === "overdue"
                    ? "Overdue"
                    : item.status === "completed-on-time"
                      ? "On time"
                      : item.status === "completed-late"
                        ? "Done late"
                        : item.status === "due-soon"
                          ? "Due soon"
                          : "Upcoming";
                return (
                  <li
                    key={item.lessonId}
                    className="space-y-1.5 rounded-xl border border-[var(--sn-border)] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-[var(--sn-text-main)]">
                          {item.lessonTitle}
                        </p>
                        <p className="text-xs text-[var(--sn-text-muted)]">
                          {item.courseTitle} · Due {item.dueAt?.slice(0, 10)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeCls}`}
                      >
                        {label}
                      </span>
                    </div>
                    {pending ? (
                      <button
                        type="button"
                        onClick={() => {
                          sendDeadlineReminder({
                            studentIds: [student.id],
                            courseId: item.courseId,
                            lessonId: item.lessonId,
                            lessonTitle: item.lessonTitle,
                            courseTitle: item.courseTitle,
                            dueAt: item.dueAt,
                            notifyParent: true,
                          });
                          setRemindedId(item.lessonId);
                        }}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--sn-olive)] px-3 text-xs font-bold text-[var(--sn-primary)]"
                      >
                        <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {remindedId === item.lessonId
                            ? "Reminder sent"
                            : "Send reminder"}
                        </span>
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section className="space-y-2">
          <h3 className="text-sm font-bold uppercase text-[var(--sn-text-muted)]">
            Completed lessons ({completedLessons.length})
          </h3>
          {completedLessons.length === 0 ? (
            <p className="text-sm text-[var(--sn-text-muted)]">
              No completed lessons yet.
            </p>
          ) : (
            <ul className="space-y-1 text-sm">
              {completedLessons.map((l) => (
                <li
                  key={l.id}
                  className="rounded-xl border border-[var(--sn-border)] px-3 py-2 font-semibold"
                >
                  {pickLocalized(l.title)}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold uppercase text-[var(--sn-text-muted)]">
            Quiz attempts ({attempts.length})
          </h3>
          {attempts.length === 0 ? (
            <p className="text-sm text-[var(--sn-text-muted)]">
              No quiz attempts yet.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {attempts.map((att, idx) => {
                const quiz = store.quizzes.find((q) => q.id === att.quizId);
                const passed = isQuizAttemptPassed(att, quiz);
                return (
                  <li
                    key={`${att.quizId}-${idx}`}
                    className="rounded-xl border border-[var(--sn-border)] p-3"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {quiz ? pickLocalized(quiz.title) : att.quizId}
                      </span>
                      <span
                        className={
                          passed ? "text-emerald-700" : "text-amber-700"
                        }
                      >
                        {att.score}/{att.total}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold uppercase text-[var(--sn-text-muted)]">
            Assignment submissions ({submissions.length})
          </h3>
          {submissions.length === 0 ? (
            <p className="text-sm text-[var(--sn-text-muted)]">None yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {submissions.map((sub) => (
                <li
                  key={sub.id}
                  className="rounded-xl border border-[var(--sn-border)] p-3"
                >
                  <p className="font-semibold">{sub.text || "Photo upload"}</p>
                  <p className="mt-1 text-xs text-[var(--sn-text-muted)]">
                    {sub.gradedAt
                      ? `Score: ${sub.score ?? 0}`
                      : "Pending review"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
