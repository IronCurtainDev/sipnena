import { useMemo } from "react";
import { Calendar, Clock } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { teacherSessionsToTimetable } from "@/features/live-schedule/sessions-from-store";
import { DAY_LABELS } from "@/features/live-schedule/strings";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { formatSubject } from "@/lib/i18n-common";
import { usePrototypeState } from "@/lib/prototype-state";

export function ParentScheduleScreen() {
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const timetable = useMemo(
    () => teacherSessionsToTimetable(state.teacherLiveSessions, store),
    [state.teacherLiveSessions, store],
  );

  return (
    <SipNenaPortalShell title="Tuition Timetable" roleOverride="parent">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--sn-text-main)]">
          Weekly Tuition Timetable
        </h2>
        <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
          Scheduled classes from your children&apos;s tuition teachers.
        </p>
      </div>

      {timetable.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center">
          <Calendar className="mx-auto h-8 w-8 text-[var(--sn-text-muted)]" />
          <p className="mt-3 text-base font-bold text-[var(--sn-text-main)]">
            No classes scheduled yet
          </p>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            When teachers add class times, they will appear here automatically.
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {timetable.map((slot) => (
            <article
              key={slot.id}
              className="space-y-2 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sn-olive)] px-3 py-1 text-xs font-bold text-[var(--sn-primary)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  <span>
                    {DAY_LABELS[slot.day]} · {slot.time}
                  </span>
                </span>
                <span className="text-xs font-bold text-[var(--sn-text-secondary)]">
                  {formatSubject("en", slot.subject)}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[var(--sn-text-main)]">
                {slot.topic}
              </h3>
              <p className="text-sm text-[var(--sn-text-secondary)]">
                {slot.teacher} · Grade {slot.grade} · {slot.mediumLabel}
              </p>
            </article>
          ))}
        </section>
      )}
    </SipNenaPortalShell>
  );
}
