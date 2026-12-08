import { useMemo } from "react";
import { Calendar, Clock } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { teacherSessionsToTimetable } from "@/features/live-schedule/sessions-from-store";
import { DAY_LABELS } from "@/features/live-schedule/strings";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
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
    <NenaLokaPortalShell title="Tuition Timetable" roleOverride="parent">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
          Weekly Tuition Timetable
        </h2>
        <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
          Scheduled classes from your children&apos;s tuition teachers.
        </p>
      </div>

      {timetable.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center">
          <Calendar className="mx-auto h-8 w-8 text-[var(--nl-text-muted)]" />
          <p className="mt-3 text-base font-bold text-[var(--nl-text-main)]">
            No classes scheduled yet
          </p>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
            When teachers add class times, they will appear here automatically.
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {timetable.map((slot) => (
            <article
              key={slot.id}
              className="space-y-2 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--nl-olive)] px-3 py-1 text-xs font-bold text-[var(--nl-primary)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden />
                  <span>
                    {DAY_LABELS[slot.day]} · {slot.time}
                  </span>
                </span>
                <span className="text-xs font-bold text-[var(--nl-text-secondary)]">
                  {formatSubject("en", slot.subject)}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[var(--nl-text-main)]">
                {slot.topic}
              </h3>
              <p className="text-sm text-[var(--nl-text-secondary)]">
                {slot.teacher} · Grade {slot.grade} · {slot.mediumLabel}
              </p>
            </article>
          ))}
        </section>
      )}
    </NenaLokaPortalShell>
  );
}
