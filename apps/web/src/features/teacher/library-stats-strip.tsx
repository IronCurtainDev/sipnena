import { Link } from "@tanstack/react-router";
import { Clock, ShieldCheck } from "lucide-react";

interface LibraryStatsStripProps {
  totalCourses: number;
  publishedCount: number;
  pendingCount: number;
  totalApprovedAccesses: number;
}

export function LibraryStatsStrip({
  totalCourses,
  publishedCount,
  pendingCount,
  totalApprovedAccesses,
}: LibraryStatsStripProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
        <p className="text-xs font-bold uppercase text-[var(--sn-text-muted)]">
          Total Courses
        </p>
        <p className="mt-1 text-2xl font-extrabold text-[var(--sn-primary)]">
          {totalCourses}
        </p>
      </div>
      <div className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
        <p className="text-xs font-bold uppercase text-[var(--sn-text-muted)]">
          Published
        </p>
        <p className="mt-1 text-2xl font-extrabold text-emerald-700">
          {publishedCount}
        </p>
      </div>
      <Link
        to="/teacher/students"
        className={`rounded-2xl border p-4 transition ${
          pendingCount > 0
            ? "border-amber-300 bg-amber-50 hover:bg-amber-100/70"
            : "border-[var(--sn-border)] bg-[var(--sn-surface)] hover:border-[var(--sn-border-selected)]"
        }`}
      >
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--sn-text-muted)]">
          <Clock className="h-3.5 w-3.5" />
          <span>Pending Requests</span>
        </p>
        <p
          className={`mt-1 text-2xl font-extrabold ${
            pendingCount > 0 ? "text-amber-900" : "text-[var(--sn-primary)]"
          }`}
        >
          {pendingCount}
        </p>
      </Link>
      <Link
        to="/teacher/students"
        className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 transition hover:border-[var(--sn-border-selected)]"
      >
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--sn-text-muted)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Permitted Seats</span>
        </p>
        <p className="mt-1 text-2xl font-extrabold text-[var(--sn-primary)]">
          {totalApprovedAccesses}
        </p>
      </Link>
    </div>
  );
}
