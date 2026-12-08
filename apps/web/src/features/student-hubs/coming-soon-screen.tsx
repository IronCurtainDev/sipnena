import { Link } from "@tanstack/react-router";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";

export function StudentComingSoonScreen({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <NenaLokaPortalShell title={title} roleOverride="student">
      <section className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[var(--nl-text-main)]">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[var(--nl-text-secondary)]">
          {description}
        </p>
        <p className="mt-4 text-sm text-[var(--nl-text-muted)]">
          This library is not live yet. Use Subjects, Assignments, Live, and
          Doubts for real course work.
        </p>
        <Link
          to="/student/courses"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-[var(--nl-cream)]"
        >
          Browse subjects
        </Link>
      </section>
    </NenaLokaPortalShell>
  );
}
