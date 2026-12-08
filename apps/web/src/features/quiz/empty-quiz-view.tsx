import { Link } from "@tanstack/react-router";

export function EmptyQuizView({ title }: { title: string }) {
  return (
    <div className="nenaloka-onboarding flex min-h-svh flex-col items-center justify-center bg-[var(--nl-page-bg)] p-6 text-center text-[var(--nl-text-main)]">
      <div className="max-w-md space-y-4 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xs">
        <h1 className="text-xl font-extrabold">{title}</h1>
        <p className="text-sm text-[var(--nl-text-secondary)]">
          {"No quiz questions yet. Open a published course from your teacher."}
        </p>
        <Link
          to="/student/courses"
          className="inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-white"
        >
          {"Browse Courses"}
        </Link>
      </div>
    </div>
  );
}
