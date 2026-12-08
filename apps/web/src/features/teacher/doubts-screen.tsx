import { useMemo, useState } from "react";
import { useMutation, useQueries, useQuery } from "@tanstack/react-query";
import { Send } from "lucide-react";
import type { Course, CourseDoubt } from "@repo/contracts";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import { listOwnCourses } from "./api-courses";
import { listCourseDoubts, replyCourseDoubt } from "./api-courses-learning";
import { TEACHER_COPY } from "./strings";
import { teacherKeys } from "./teacher-query-keys";
import { useTeacherMe } from "./use-teacher-me";

type DoubtRow = CourseDoubt & { course?: Course };

export function TeacherDoubtsScreen() {
  const { toast, showToast } = useToastMessage();
  const copy = TEACHER_COPY;
  const me = useTeacherMe();
  const active = Boolean(me.data?.status === "active");
  const [filter, setFilter] = useState<"pending" | "answered" | "all">(
    "pending",
  );
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const coursesQuery = useQuery({
    queryKey: teacherKeys.courses(),
    queryFn: () => listOwnCourses({ limit: 50 }),
    enabled: active,
  });
  const courses = coursesQuery.data?.data ?? [];

  const doubtQueries = useQueries({
    queries: courses.map((course) => ({
      queryKey: teacherKeys.doubts(course.id),
      queryFn: () => listCourseDoubts(course.id, { limit: 50 }),
      enabled: active,
    })),
  });

  const rows = useMemo(() => {
    const courseById = new Map(courses.map((c) => [c.id, c]));
    const merged: DoubtRow[] = [];
    courses.forEach((course, index) => {
      for (const doubt of doubtQueries[index]?.data?.data ?? []) {
        merged.push({ ...doubt, course: courseById.get(doubt.courseId) });
      }
    });
    return merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [courses, doubtQueries]);

  const visible = rows.filter((d) => {
    const answered = Boolean(d.replyBody);
    if (filter === "pending") return !answered;
    if (filter === "answered") return answered;
    return true;
  });

  const replyMutation = useMutation({
    mutationFn: ({
      courseId,
      doubtId,
      body,
    }: {
      courseId: string;
      doubtId: string;
      body: string;
    }) => replyCourseDoubt(courseId, doubtId, { body }),
  });

  const handleSendReply = async (row: DoubtRow) => {
    const text = drafts[row.id]?.trim();
    if (!text) return;
    try {
      await replyMutation.mutateAsync({
        courseId: row.courseId,
        doubtId: row.id,
        body: text,
      });
      setDrafts((prev) => ({ ...prev, [row.id]: "" }));
      showToast(copy.replySentToast);
    } catch {
      showToast("Could not send reply.");
    }
  };

  return (
    <NenaLokaPortalShell
      title={copy.doubtsPageTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <div className="flex gap-1 border-b border-[var(--nl-border)] text-base font-bold text-[var(--nl-text-secondary)]">
        {(
          [
            { id: "pending", label: copy.filterPending },
            { id: "answered", label: copy.filterAnswered },
            { id: "all", label: copy.filterAll },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-12 border-b-2 px-3 ${
              filter === tab.id
                ? "border-[var(--nl-primary)] text-[var(--nl-primary)]"
                : "border-transparent"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-5">
        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--nl-text-muted)]">
            No doubts in this view.
          </p>
        ) : null}
        {visible.map((d) => (
          <article
            key={d.id}
            className="space-y-3 border-t border-[var(--nl-border)] py-5 first:border-t-0"
          >
            <div>
              <h3 className="text-base font-bold text-[var(--nl-text-main)]">
                {d.authorName}
              </h3>
              <p className="text-base text-[var(--nl-text-muted)]">
                {formatGrade("en", d.course?.grade ?? 8)} ·{" "}
                {formatSubject("en", d.course?.subject ?? "Science")} ·{" "}
                {d.course?.title ?? d.courseId} ·{" "}
                {new Date(d.createdAt).toLocaleString("en-LK")}
              </p>
            </div>
            <p className="text-base leading-relaxed text-[var(--nl-text-main)]">
              {d.body}
            </p>
            {d.replyBody ? (
              <div className="space-y-1.5 rounded-2xl bg-[var(--nl-olive)]/70 p-4">
                <p className="text-base font-bold text-[var(--nl-primary)]">
                  Teacher ·{" "}
                  {d.replyAt ? new Date(d.replyAt).toLocaleString("en-LK") : ""}
                </p>
                <p className="text-base leading-relaxed text-[var(--nl-text-main)]">
                  {d.replyBody}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row">
                <textarea
                  rows={2}
                  value={drafts[d.id] ?? ""}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [d.id]: e.target.value,
                    }))
                  }
                  placeholder={copy.replyPlaceholder}
                  className="min-h-12 flex-1 rounded-xl border border-[var(--nl-border)] px-3 py-3 text-base"
                />
                <button
                  type="button"
                  disabled={replyMutation.isPending}
                  onClick={() => void handleSendReply(d)}
                  className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-[var(--nl-primary)] px-4 text-base font-bold text-white disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  {copy.sendReplyBtn}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </NenaLokaPortalShell>
  );
}
