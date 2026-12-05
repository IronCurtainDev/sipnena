import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import { useOptionalRouteParam } from "@/lib/route-params";
import { ParentChildStatRow } from "./child-detail-panels";
import { ParentUnlinkedChildNotice } from "./issues-panels";
import {
  mapChildCoursesToStats,
  mapParentChildToStudent,
  mapRelationship,
} from "./parent-api-mappers";
import { PARENT_COPY } from "./strings";
import { useParentChildCourses, useParentMe } from "./use-parent-api";

export function ParentChildDetailScreen() {
  const studentId = useOptionalRouteParam("studentId");
  const navigate = useNavigate();
  const { toast } = useToastMessage();
  const copy = PARENT_COPY;
  const me = useParentMe();
  const childRow = (me.data?.children ?? []).find(
    (row) => row.studentUserId === studentId,
  );
  const courses = useParentChildCourses(childRow?.studentUserId);

  if (!me.isPending && (!studentId || !childRow)) {
    return (
      <SipNenaPortalShell title={copy.pageTitle} roleOverride="parent">
        <ParentUnlinkedChildNotice />
      </SipNenaPortalShell>
    );
  }

  if (!childRow) {
    return (
      <SipNenaPortalShell title={copy.pageTitle} roleOverride="parent">
        <p className="text-sm text-[var(--sn-text-secondary)]">Loading…</p>
      </SipNenaPortalShell>
    );
  }

  const student = mapParentChildToStudent(childRow);
  const stats = mapChildCoursesToStats(courses.data ?? []);
  const relationship = mapRelationship(childRow.relationship);

  return (
    <SipNenaPortalShell
      title={student.name}
      roleOverride="parent"
      toastMessage={toast}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/parent"
          aria-label={copy.backToChildren}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-main)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-2xl font-extrabold text-[var(--sn-text-main)]">
            {student.name}
          </h2>
          <p className="text-sm text-[var(--sn-text-secondary)]">
            {formatGrade("en", student.grade)} ·{" "}
            {formatMedium("en", student.medium)} ·{" "}
            {copy.relationship[relationship]}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            void navigate({
              to: "/parent/child/$studentId/progress",
              params: { studentId: student.id },
            })
          }
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white"
        >
          <BarChart3 className="h-4 w-4" aria-hidden />
          Progress
        </button>
      </div>

      <ParentChildStatRow stats={stats} copy={copy} />

      <section className="mt-4 space-y-3 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5">
        <h3 className="text-base font-extrabold text-[var(--sn-text-main)]">
          Courses
        </h3>
        {stats.courseProgress.length === 0 ? (
          <p className="text-sm text-[var(--sn-text-secondary)]">
            No course enrollments yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {stats.courseProgress.map((row) => (
              <li
                key={row.courseId}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--sn-border)] px-4 py-3"
              >
                <span className="font-bold text-[var(--sn-text-main)]">
                  {row.title}
                </span>
                <span className="text-sm font-semibold text-[var(--sn-primary)]">
                  {row.percent}%
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </SipNenaPortalShell>
  );
}
