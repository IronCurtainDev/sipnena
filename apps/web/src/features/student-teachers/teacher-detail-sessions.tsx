import { ExternalLink, Radio } from "lucide-react";
import { DAY_LABELS } from "@/features/live-schedule/strings";
import { formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { TeacherLiveSession } from "@/lib/prototype-state";
import type { StudentTeachersCopy } from "./strings";
import { sortUpcomingSessions } from "./upcoming-sessions";

interface TeacherDetailSessionsProps {
  lang: AppLanguage;
  copy: StudentTeachersCopy;
  sessions: TeacherLiveSession[];
  onJoin: (session: TeacherLiveSession) => void;
}

export function TeacherDetailSessions({
  lang,
  copy,
  sessions,
  onJoin,
}: TeacherDetailSessionsProps) {
  const upcoming = sortUpcomingSessions(sessions);

  return (
    <section data-testid="student-teacher-sessions" className="w-full">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--sn-text-main)]">
          <Radio className="h-4 w-4 text-[var(--sn-primary)]" />
          {copy.sessionsLabel}
        </h3>
        {upcoming.length > 0 ? (
          <span className="text-xs font-semibold text-[var(--sn-text-secondary)]">
            {copy.sessionCount(upcoming.length)}
          </span>
        ) : null}
      </div>

      {upcoming.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--sn-text-secondary)]">
          {copy.noSessions}
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {upcoming.map((session) => (
            <li
              key={session.id}
              className="flex items-center gap-3 rounded-2xl border border-[var(--sn-border)] bg-white px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-[var(--sn-text-main)]">
                  {session.topic}
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[var(--sn-text-secondary)]">
                  {DAY_LABELS[session.day][lang]} · {session.time} ·{" "}
                  {formatSubject(lang, session.subject)} · {session.channel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJoin(session)}
                data-testid={`student-teacher-join-${session.id}`}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-3 text-xs font-bold text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {copy.joinBtn}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
