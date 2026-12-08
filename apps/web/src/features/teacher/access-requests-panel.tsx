import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Clock, X } from "lucide-react";
import type { Course, CourseAccessRequest } from "@repo/contracts";
import { decideCourseAccessRequest } from "./api-courses-ops";
import { teacherKeys } from "./teacher-query-keys";

interface AccessRequestsPanelProps {
  requests: CourseAccessRequest[];
  ownedCourses: Course[];
  onToast: (msg: string) => void;
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "ST";
}

function formatRequestTime(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms).toLocaleDateString("en-LK", {
    month: "short",
    day: "numeric",
  });
}

export function AccessRequestsPanel({
  requests,
  ownedCourses,
  onToast,
}: AccessRequestsPanelProps) {
  const queryClient = useQueryClient();
  const courseById = new Map(ownedCourses.map((c) => [c.id, c]));

  const pending = [...requests]
    .filter((r) => courseById.has(r.courseId) && r.status === "pending")
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));

  const decideMutation = useMutation({
    mutationFn: ({
      requestId,
      courseId,
      decision,
    }: {
      requestId: string;
      courseId: string;
      decision: "approved" | "rejected";
    }) => decideCourseAccessRequest(requestId, { courseId, decision }),
    onSuccess: async (_data, vars) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: teacherKeys.accessRequests(vars.courseId),
        }),
        queryClient.invalidateQueries({
          queryKey: teacherKeys.enrollments(vars.courseId),
        }),
      ]);
    },
  });

  if (pending.length === 0) return null;

  const handleDecision = async (
    req: CourseAccessRequest,
    decision: "approved" | "rejected",
  ) => {
    try {
      await decideMutation.mutateAsync({
        requestId: req.id,
        courseId: req.courseId,
        decision,
      });
      onToast(
        decision === "approved"
          ? `Approved access for ${req.studentName}`
          : `Rejected access for ${req.studentName}`,
      );
    } catch {
      onToast("Could not update access request.");
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-5">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-amber-950">
          <Clock className="h-5 w-5" />
          <span>Waiting for you</span>
          <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
            {pending.length}
          </span>
        </h2>
        <p className="mt-0.5 text-xs text-amber-900/80">
          Approve to unlock lessons. Reject if this request is not for your
          class. To remove access later, use Revoke in the student list below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 2xl:grid-cols-2">
        {pending.map((req) => {
          const course = courseById.get(req.courseId);
          const courseTitle = course ? course.title : req.courseId;
          const dateLabel = formatRequestTime(req.requestedAt);

          return (
            <article
              key={req.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-white px-3 py-2.5 sm:flex-nowrap"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--nl-sage)] text-xs font-extrabold text-[var(--nl-primary)]"
              >
                {initialsFor(req.studentName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-[var(--nl-text-main)]">
                  {req.studentName}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--nl-text-muted)]">
                  <span className="font-semibold text-[var(--nl-primary)]">
                    {courseTitle}
                  </span>
                  {dateLabel ? <span>· {dateLabel}</span> : null}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={decideMutation.isPending}
                  onClick={() => void handleDecision(req, "approved")}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--nl-primary)] px-3 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
                >
                  <Check className="h-4 w-4" />
                  Approve
                </button>
                <button
                  type="button"
                  disabled={decideMutation.isPending}
                  onClick={() => void handleDecision(req, "rejected")}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                  Reject
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
