import { Link } from "@tanstack/react-router";

export function EmptyQuizView({ title }: { title: string }) {
  return (
    <div className="sipnena-onboarding flex min-h-svh flex-col items-center justify-center bg-[var(--sn-page-bg)] p-6 text-center text-[var(--sn-text-main)]">
      <div className="max-w-md space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs">
        <h1 className="text-xl font-extrabold">{title}</h1>
        <p className="text-sm text-[var(--sn-text-secondary)]">
          {"No quiz questions yet. Open a published course from your teacher."}
        </p>
        <Link
          to="/student/courses"
          className="inline-flex min-h-[44px] items-center justify-center rounded-2xl bg-[var(--sn-primary)] px-5 text-sm font-bold text-white"
        >
          {"Browse Courses"}
        </Link>
      </div>
    </div>
  );
}
