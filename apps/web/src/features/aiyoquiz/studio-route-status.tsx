import { Link } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";

export function StudioRouteLoading() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="h-20 animate-pulse rounded-3xl bg-[var(--as-ink)]/90" />
      <div className="h-80 animate-pulse rounded-2xl border border-[var(--as-line)] bg-white" />
    </div>
  );
}

export function StudioRouteError({ message }: { message: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center py-8">
      <div className="w-full max-w-lg rounded-3xl border border-[var(--as-line)] bg-white p-8 text-center shadow-[0_24px_50px_-32px_rgba(26,26,26,0.45)]">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
          <AlertCircle className="size-6" aria-hidden />
        </span>
        <p className="mt-5 text-base font-semibold text-[var(--as-ink)]">
          {message}
        </p>
        <Link
          to="/aiyoquiz/studio"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--as-ink)] px-5 text-sm font-bold text-white transition-colors hover:bg-[var(--as-ink)]/90"
        >
          Back to quizzes
        </Link>
      </div>
    </div>
  );
}
