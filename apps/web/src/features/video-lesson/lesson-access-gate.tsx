import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";

export function LessonAccessGate({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="sipnena-onboarding flex min-h-svh items-center justify-center bg-[var(--sn-page-bg)] p-6 text-center text-[var(--sn-text-main)]">
      <div className="max-w-md space-y-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-8">
        <Lock className="mx-auto h-8 w-8 text-[var(--sn-primary)]" />
        <h1 className="text-xl font-bold">Course Access Required</h1>
        <p className="text-sm text-[var(--sn-text-secondary)]">
          Only enrolled students can view and work on lessons in this course.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Link
            to="/student/courses"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--sn-primary)] px-5 text-sm font-bold text-white"
          >
            Back to My Courses
          </Link>
          {!signedIn ? (
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--sn-border)] px-5 text-sm font-bold"
            >
              Student Sign In
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
