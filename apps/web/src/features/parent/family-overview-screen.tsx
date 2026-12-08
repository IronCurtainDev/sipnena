import { Link } from "@tanstack/react-router";
import { AlertTriangle, BarChart3, Plus } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { ParentChildCard } from "./child-card";
import {
  mapChildCoursesToStats,
  mapParentChildToStudent,
  mapRelationship,
} from "./parent-api-mappers";
import { PARENT_COPY } from "./strings";
import { useParentChildCourses, useParentMe } from "./use-parent-api";

function ChildCardWithCourses({
  childId,
  name,
  email,
  grade,
  medium,
  relationship,
}: {
  childId: string;
  name: string;
  email: string;
  grade: number | null;
  medium: string | null;
  relationship: string;
}) {
  const courses = useParentChildCourses(childId);
  const child = mapParentChildToStudent({
    studentUserId: childId,
    name,
    email,
    grade: grade as 6 | 7 | 8 | 9 | 10 | 11 | null,
    medium: medium as "si" | "ta" | "en" | null,
    relationship,
    linkedAt: new Date().toISOString(),
  });
  const stats = mapChildCoursesToStats(courses.data ?? []);
  return (
    <ParentChildCard
      child={child}
      relationship={mapRelationship(relationship)}
      stats={stats}
      copy={PARENT_COPY}
    />
  );
}

export function ParentFamilyOverviewScreen() {
  const { toast } = useToastMessage();
  const copy = PARENT_COPY;
  const me = useParentMe();
  const children = me.data?.children ?? [];

  return (
    <NenaLokaPortalShell
      title={copy.pageTitle}
      roleOverride="parent"
      toastMessage={toast}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
            {copy.guardianGreeting}
            {me.data?.name ? ` · ${me.data.name.split(" ")[0]}` : ""}
          </h2>
          <p className="mt-1 text-base text-[var(--nl-text-secondary)]">
            {copy.guardianSub}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/parent/progress"
            data-testid="parent-overview-progress-link"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
          >
            <BarChart3 className="h-4 w-4" aria-hidden />
            <span>Student progress</span>
          </Link>
          <Link
            to="/parent/issues"
            data-testid="parent-overview-issues-link"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 text-sm font-bold text-rose-900 hover:bg-rose-100"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden />
            <span>Issues &amp; alerts</span>
          </Link>
          <Link
            to="/parent/link-request"
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-[var(--nl-primary)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--nl-primary-hover)]"
          >
            <Plus className="mr-2 h-4 w-4" aria-hidden />
            {copy.linkChildBtn}
          </Link>
        </div>
      </div>

      {me.isPending ? (
        <p className="text-sm text-[var(--nl-text-secondary)]">Loading…</p>
      ) : children.length === 0 ? (
        <section className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center shadow-xs">
          <h3 className="text-lg font-extrabold text-[var(--nl-text-main)]">
            {copy.emptyTitle}
          </h3>
          <p className="mt-2 text-base text-[var(--nl-text-secondary)]">
            {copy.emptySub}
          </p>
          <p className="mt-4 text-sm text-[var(--nl-text-muted)]">
            Ask an administrator to link your account to your child.
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {children.map((child) => (
            <ChildCardWithCourses
              key={child.studentUserId}
              childId={child.studentUserId}
              name={child.name}
              email={child.email}
              grade={child.grade}
              medium={child.medium}
              relationship={child.relationship}
            />
          ))}
        </section>
      )}
    </NenaLokaPortalShell>
  );
}
