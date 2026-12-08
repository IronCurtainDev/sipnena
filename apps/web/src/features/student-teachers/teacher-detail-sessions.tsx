import { CalendarClock, ExternalLink, Radio } from "lucide-react";
import { DAY_LABELS } from "@/features/live-schedule/strings";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { StudentTeachersCopy } from "./strings";
import type { TeacherPublicSession } from "./teacher-session-types";

interface TeacherDetailSessionsProps {
  copy: StudentTeachersCopy;
  sessions: TeacherPublicSession[];
  onJoin: (session: TeacherPublicSession) => void;
}

export function TeacherDetailSessions({
  copy,
  sessions,
  onJoin,
}: TeacherDetailSessionsProps) {
  const upcoming = sessions;

  return (
    <section data-testid="student-teacher-sessions" className="w-full">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
            <Radio
              className="h-5 w-5 text-[var(--nl-primary)]"
              aria-hidden="true"
            />
            {copy.sessionsLabel}
          </h3>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)] sm:text-base">
            {copy.sessionsSub}
          </p>
        </div>
        {upcoming.length > 0 ? (
          <span className="text-sm font-semibold text-[var(--nl-text-secondary)]">
            {copy.sessionCount(upcoming.length)}
          </span>
        ) : null}
      </div>

      {upcoming.length === 0 ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-[var(--nl-border)] bg-white/70 p-8 text-center">
          <CalendarClock
            className="mx-auto h-9 w-9 text-[var(--nl-primary)] opacity-40"
            aria-hidden="true"
          />
          <p className="mt-3 text-base font-semibold text-[var(--nl-text-secondary)]">
            {copy.noSessions}
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {upcoming.map((session) => (
            <li key={session.id}>
              <article className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-[var(--nl-border)] bg-white p-4 shadow-xs transition-colors hover:border-[var(--nl-primary)] sm:p-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[var(--nl-primary)] px-2.5 py-1 text-xs font-extrabold text-white">
                      {DAY_LABELS[session.day]} · {session.time}
                    </span>
                    <span className="rounded-full border border-[var(--nl-border)] bg-[var(--nl-cream)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-primary)]">
                      {formatGrade("en", session.grade)} ·{" "}
                      {formatSubject("en", session.subject)}
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-[var(--nl-text-main)]">
                    {session.topic}
                  </h4>
                  <p className="text-sm font-semibold text-[var(--nl-text-secondary)]">
                    {session.channel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJoin(session)}
                  data-testid={`student-teacher-join-${session.id}`}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--nl-primary-hover)] sm:w-auto sm:self-start"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  {copy.joinBtn}
                </button>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
