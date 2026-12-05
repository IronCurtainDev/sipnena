import { useState } from "react";
import { CalendarClock, CheckCircle2 } from "lucide-react";
import { parseDeadlineEndMs } from "@/data/courses";

interface LessonDeadlineBannerProps {
  dueAt?: string;
  isDone: boolean;
}

export function LessonDeadlineBanner({
  dueAt,
  isDone,
}: LessonDeadlineBannerProps) {
  const [nowMs] = useState(() => Date.now());
  if (!dueAt) return null;
  const dueEndMs = parseDeadlineEndMs(dueAt);
  const overdue = !isDone && dueEndMs !== null && nowMs > dueEndMs;
  const dateLabel = dueAt.slice(0, 10);

  if (isDone) {
    return (
      <div
        data-testid="lesson-deadline-banner"
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-900"
      >
        <span className="inline-flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Completed · Deadline was {dateLabel}</span>
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="lesson-deadline-banner"
      className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold ${
        overdue
          ? "border-rose-200 bg-rose-50 text-rose-900"
          : "border-amber-200 bg-amber-50 text-amber-950"
      }`}
    >
      <span className="inline-flex items-center gap-2">
        <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          {overdue
            ? `Deadline missed (was ${dateLabel}) — complete this lesson as soon as possible.`
            : `Complete before ${dateLabel}`}
        </span>
      </span>
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
          overdue ? "bg-rose-200 text-rose-950" : "bg-amber-200 text-amber-950"
        }`}
      >
        {overdue ? "Overdue" : "Deadline"}
      </span>
    </div>
  );
}
