import { useMemo } from "react";
import { Calendar, Lightbulb } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { sessionsForToday } from "@/features/live-schedule/sessions-from-store";
import type { AppLanguage } from "@/lib/language";
import { usePrototypeState } from "@/lib/prototype-state";
import { formatSubject } from "@/lib/i18n-common";
import { HOME_STRINGS } from "./strings";

interface TimetableProgressProps {
  lang: AppLanguage;
  onJoinSession?: (id: string) => void;
}

export function TimetableWidget({
  lang,
  onJoinSession,
}: TimetableProgressProps) {
  const t = HOME_STRINGS[lang];
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const slots = useMemo(
    () => sessionsForToday(state.teacherLiveSessions, store),
    [state.teacherLiveSessions, store],
  );

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--sn-surface-selected)] text-[var(--sn-primary)]">
            <Calendar className="h-4 w-4" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-bold text-[var(--sn-text-main)] sm:text-base">
            {t.todaysTimetableTitle}
          </h3>
        </div>
        <span className="rounded-full bg-[var(--sn-surface-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--sn-text-secondary)]">
          {t.timetableDayLabel}
        </span>
      </div>

      <div className="space-y-2">
        {slots.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-4 text-sm text-[var(--sn-text-secondary)]">
            {lang === "si"
              ? "අද සජීවී පන්ති නැත."
              : lang === "ta"
                ? "இன்று நேரலை வகுப்புகள் இல்லை."
                : "No live sessions scheduled yet."}
          </p>
        ) : null}
        {slots.map((slot, idx) => {
          const isNext = idx === 0;
          const title = slot.localizedTopic[lang];
          const subtitle = `${formatSubject(lang, slot.subject)} • ${slot.teacher}`;

          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => onJoinSession?.(slot.id)}
              className={`group flex w-full items-start gap-3 rounded-xl p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] ${
                isNext
                  ? "border border-[var(--sn-border-selected)] bg-[var(--sn-surface-selected)]"
                  : "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] hover:bg-[var(--sn-surface)]"
              }`}
            >
              <span
                className={`shrink-0 rounded-md px-2 py-1 text-xs font-bold ${
                  isNext
                    ? "bg-[var(--sn-primary)] text-white"
                    : "bg-[var(--sn-border)] text-[var(--sn-text-secondary)]"
                }`}
              >
                {slot.time}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-xs font-bold text-[var(--sn-text-main)]">
                    {title}
                  </span>
                  {isNext && (
                    <span className="rounded-md bg-[var(--sn-surface)] px-1.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
                      {t.nextSlotLabel}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs font-medium leading-snug text-[var(--sn-text-muted)]">
                  {subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StudyTipWidget({ lang }: { lang: AppLanguage }) {
  const t = HOME_STRINGS[lang];

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 p-4">
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white"
      >
        <Lightbulb className="h-4 w-4" />
      </span>
      <p className="text-xs leading-relaxed font-medium text-amber-950/90 sm:text-sm">
        <strong className="font-bold">{t.studyTipPrefix}</strong>{" "}
        {t.studyTipText}
      </p>
    </div>
  );
}

/** Compact next-session for phones (aside is desktop/tablet). */
export function MobileSupportStrip({
  lang,
  onJoinSession,
}: TimetableProgressProps) {
  const t = HOME_STRINGS[lang];
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const slots = useMemo(
    () => sessionsForToday(state.teacherLiveSessions, store),
    [state.teacherLiveSessions, store],
  );
  const next = slots[0];
  if (!next) return null;

  return (
    <section
      aria-label={t.todaysTimetableTitle}
      className="grid grid-cols-1 gap-3 sm:hidden"
    >
      <button
        type="button"
        onClick={() => onJoinSession?.(next.id)}
        className="flex items-center gap-3 rounded-2xl border border-[var(--sn-border-selected)] bg-[var(--sn-surface-selected)] p-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)]"
      >
        <span className="shrink-0 rounded-md bg-[var(--sn-primary)] px-2 py-1 text-xs font-bold text-white">
          {next.time}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-xs font-bold text-[var(--sn-text-main)]">
              {next.localizedTopic[lang]}
            </span>
            <span className="shrink-0 text-xs font-bold text-[var(--sn-primary)]">
              {t.nextSlotLabel}
            </span>
          </div>
          <p className="truncate text-xs text-[var(--sn-text-muted)]">
            {formatSubject(lang, next.subject)} • {next.teacher}
          </p>
        </div>
      </button>
    </section>
  );
}
