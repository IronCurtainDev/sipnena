import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  MessageCirclePlus,
  ThumbsUp,
} from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import {
  useCreateDoubtMutation,
  useStudentDoubts,
  useStudentEnrollments,
  useUpvoteDoubtMutation,
} from "@/features/student/use-student-courses";
import { useOptionalRouteParam } from "@/lib/route-params";
import { AskDoubtModal } from "./ask-doubt-modal";
import { DOUBTS_COPY } from "./strings";

export function DoubtsAndQaScreen({
  courseScoped = false,
}: {
  courseScoped?: boolean;
}) {
  const routeCourseId = useOptionalRouteParam("courseId");
  const scopedCourseId = courseScoped ? (routeCourseId ?? "") : null;
  const { toast, showToast } = useToastMessage();
  const copy = DOUBTS_COPY;
  const [statusFilter, setStatusFilter] = useState<
    "all" | "answered" | "pending"
  >("all");
  const [isAskOpen, setIsAskOpen] = useState(false);

  const enrollmentsQuery = useStudentEnrollments();
  const doubtsQuery = useStudentDoubts(scopedCourseId || undefined);
  const createDoubt = useCreateDoubtMutation();
  const upvoteDoubt = useUpvoteDoubtMutation();

  const enrolledIds = new Set(
    (enrollmentsQuery.data?.data ?? []).map((row) => row.courseId),
  );
  const courseAccessDenied =
    courseScoped &&
    Boolean(scopedCourseId) &&
    !enrolledIds.has(scopedCourseId ?? "");

  const filteredDoubts = useMemo(() => {
    const rows = doubtsQuery.data?.data ?? [];
    return rows.filter((d) => {
      if (statusFilter === "answered") return Boolean(d.replyBody);
      if (statusFilter === "pending") return !d.replyBody;
      return true;
    });
  }, [doubtsQuery.data?.data, statusFilter]);

  if (courseAccessDenied) {
    return (
      <NenaLokaPortalShell title={copy.courseQaTitle} roleOverride="student">
        <div className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center">
          <h2 className="text-lg font-extrabold text-[var(--nl-text-main)]">
            Course Access Required
          </h2>
          <p className="mt-2 text-sm text-[var(--nl-text-secondary)]">
            Only enrolled students can view course Q&amp;A.
          </p>
          <Link
            to="/student/courses"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-white"
          >
            Back to My Courses
          </Link>
        </div>
      </NenaLokaPortalShell>
    );
  }

  return (
    <NenaLokaPortalShell
      title={courseScoped ? copy.courseQaTitle : copy.pageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      {courseScoped ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/student/courses/$courseId"
            params={{ courseId: scopedCourseId ?? "" }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--nl-primary)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{copy.backToCourse}</span>
          </Link>
        </div>
      ) : null}

      <section className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[var(--nl-text-main)]">
              {copy.heroTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--nl-text-secondary)]">
              {copy.heroSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAskOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-[var(--nl-primary)] px-5 text-xs font-bold text-white shadow-sm hover:bg-[var(--nl-primary-hover)]"
          >
            <MessageCirclePlus className="h-4 w-4" />
            <span>{copy.askDoubtBtn}</span>
          </button>
        </div>

        <div className="mt-4 inline-flex rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] p-0.5 text-xs font-bold">
          {(
            [
              { id: "all", label: copy.statusAll },
              { id: "answered", label: copy.statusAnswered },
              { id: "pending", label: copy.statusPending },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`rounded-lg px-3 py-1.5 ${
                statusFilter === st.id
                  ? "bg-white text-[var(--nl-primary)] shadow-2xs"
                  : "text-[var(--nl-text-secondary)]"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-4">
        {filteredDoubts.map((d) => (
          <article
            key={d.id}
            className="rounded-3xl border border-[var(--nl-border)] bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--nl-text-muted)]">
                {d.authorName} · {d.createdAt.slice(0, 10)}
              </p>
              <button
                type="button"
                onClick={() => upvoteDoubt.mutate(d.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>
                  {copy.helpfulLabel} ({d.upvotes})
                </span>
              </button>
            </div>
            <p className="mt-2 text-sm font-bold leading-relaxed text-[var(--nl-text-main)]">
              {d.body}
            </p>
            {d.replyBody ? (
              <div className="mt-3 rounded-2xl border border-emerald-200 bg-[var(--nl-olive)]/55 p-4">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--nl-primary)]">
                  <BadgeCheck className="h-4 w-4 text-emerald-700" />
                  <span>{copy.verifiedTeacherBadge}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--nl-text-main)] sm:text-sm">
                  {d.replyBody}
                </p>
              </div>
            ) : null}
          </article>
        ))}
      </div>

      <AskDoubtModal
        isOpen={isAskOpen}
        defaultCourseId={scopedCourseId ?? ""}
        courseOptions={(enrollmentsQuery.data?.data ?? []).map((row) => ({
          id: row.courseId,
          title: row.course.title,
        }))}
        onClose={() => setIsAskOpen(false)}
        onSubmit={(payload) => {
          createDoubt.mutate(
            { courseId: payload.courseId, body: payload.question },
            { onSuccess: () => showToast(copy.postedToast) },
          );
        }}
      />
    </NenaLokaPortalShell>
  );
}
