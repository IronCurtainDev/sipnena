import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Link2, Mail, Phone, Trophy, Users, X } from "lucide-react";
import { Feedback } from "@/components/app/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import { getAdminStudent } from "./api-ops";

export function AdminStudentDetailDrawer({
  studentId,
  onClose,
}: {
  studentId: string | null;
  onClose: () => void;
}) {
  const detail = useQuery({
    queryKey: ["admin", "students", studentId],
    queryFn: () => getAdminStudent(studentId!),
    enabled: Boolean(studentId),
  });

  if (!studentId) return null;

  const student = detail.data;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-student-detail-title"
      data-testid="admin-student-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
    >
      <div className="h-full w-full max-w-md space-y-5 overflow-y-auto bg-[var(--nl-surface)] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              id="admin-student-detail-title"
              className="text-xl font-extrabold text-[var(--nl-primary)]"
            >
              {student?.name ?? "Student details"}
            </h2>
            {student ? (
              <p className="text-sm text-[var(--nl-text-muted)]">
                {formatGrade("en", student.grade)} ·{" "}
                {formatMedium("en", student.medium)}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--nl-border)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {detail.isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
        ) : detail.isError ? (
          <Feedback error={detail.error} />
        ) : student ? (
          <>
            <section className="space-y-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] p-4 text-sm">
              <p className="flex items-center gap-2 font-semibold text-[var(--nl-text-main)]">
                <Mail className="h-4 w-4 text-[var(--nl-text-muted)]" />
                <span>{student.email}</span>
              </p>
              {student.phone ? (
                <p className="flex items-center gap-2 text-[var(--nl-text-secondary)]">
                  <Phone className="h-4 w-4 text-[var(--nl-text-muted)]" />
                  <span>{student.phone}</span>
                </p>
              ) : null}
              <p className="text-xs text-[var(--nl-text-muted)]">
                Joined {formatDate(student.createdAt)} · Status:{" "}
                <strong className="capitalize text-[var(--nl-text-main)]">
                  {student.status}
                </strong>
              </p>
              {student.notes ? (
                <p className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-2.5 text-xs text-[var(--nl-text-secondary)]">
                  {student.notes}
                </p>
              ) : null}
            </section>

            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold uppercase text-[var(--nl-text-muted)]">
                  <Users className="h-4 w-4" />
                  <span>Linked parents ({student.guardians.length})</span>
                </h3>
                <Link
                  to="/admin/links"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--nl-primary)] hover:underline"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Manage links</span>
                </Link>
              </div>
              {student.guardians.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--nl-border)] p-3 text-sm text-[var(--nl-text-muted)]">
                  No parent or guardian linked yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {student.guardians.map((g) => (
                    <li
                      key={g.linkId}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--nl-border)] p-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[var(--nl-text-main)]">
                          {g.name}
                        </p>
                        <p className="truncate text-xs text-[var(--nl-text-muted)]">
                          {g.email}
                        </p>
                      </div>
                      <span className="rounded-full bg-[var(--nl-olive)] px-2.5 py-0.5 text-xs font-bold capitalize text-[var(--nl-primary)]">
                        {g.relationship}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold uppercase text-[var(--nl-text-muted)]">
                <Trophy className="h-4 w-4" />
                <span>AiyoQuiz activity</span>
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-[var(--nl-border)] p-3">
                  <p className="text-lg font-black text-[var(--nl-text-main)]">
                    {student.quizActivity.sessionsPlayed}
                  </p>
                  <p className="text-xs text-[var(--nl-text-muted)]">
                    Sessions
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--nl-border)] p-3">
                  <p className="text-lg font-black text-[var(--nl-text-main)]">
                    {student.quizActivity.totalCorrect}
                  </p>
                  <p className="text-xs text-[var(--nl-text-muted)]">Correct</p>
                </div>
                <div className="rounded-xl border border-[var(--nl-border)] p-3">
                  <p className="text-lg font-black text-[var(--nl-text-main)]">
                    {student.quizActivity.bestScore ?? "—"}
                  </p>
                  <p className="text-xs text-[var(--nl-text-muted)]">
                    Best score
                  </p>
                </div>
              </div>
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
