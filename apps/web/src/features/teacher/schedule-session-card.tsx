import { Pencil, Trash2, Video } from "lucide-react";
import type { CourseLiveSession } from "@repo/contracts";
import type { TeacherScheduleCopy } from "./schedule-strings";

interface ScheduleSessionCardProps {
  copy: TeacherScheduleCopy;
  session: CourseLiveSession;
  onEdit: (session: CourseLiveSession) => void;
  onDelete: (session: CourseLiveSession) => void;
  onStart: (session: CourseLiveSession) => void;
}

function formatStartsAt(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-LK", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ScheduleSessionCard({
  copy,
  session,
  onEdit,
  onDelete,
  onStart,
}: ScheduleSessionCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-[2rem] border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs">
      <div>
        <p className="text-base font-bold text-[var(--nl-primary)]">
          {formatStartsAt(session.startsAt)}
        </p>
        <h3 className="mt-3 text-lg leading-snug font-extrabold text-[var(--nl-text-main)]">
          {session.title}
        </h3>
        {session.notes ? (
          <p className="mt-2 text-base text-[var(--nl-text-secondary)]">
            {session.notes}
          </p>
        ) : null}
        {session.meetingUrl ? (
          <p className="mt-2 truncate text-base font-semibold text-[var(--nl-primary)]">
            {session.meetingUrl}
          </p>
        ) : (
          <p className="mt-2 text-base text-[var(--nl-text-muted)]">
            {copy.meetingUrlMissing}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onStart(session)}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white"
        >
          <Video className="h-4 w-4" />
          {copy.openMeetingBtn}
        </button>
        <button
          type="button"
          onClick={() => onEdit(session)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-[var(--nl-border)] px-4 text-sm font-bold"
        >
          <Pencil className="h-4 w-4" />
          {copy.editSessionBtn}
        </button>
        <button
          type="button"
          onClick={() => onDelete(session)}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border border-red-200 bg-red-50 px-4 text-sm font-bold text-red-700"
        >
          <Trash2 className="h-4 w-4" />
          {copy.deleteSessionBtn}
        </button>
      </div>
    </article>
  );
}
