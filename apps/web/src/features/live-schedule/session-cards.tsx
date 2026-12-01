import { Bell, Play } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { RecordedSession, TimetableSession } from "./mock-data";
import { DAY_LABELS, type LiveScheduleCopy } from "./strings";

export function TimetableSessionCards({
  lang,
  copy,
  timetable,
  reminders,
  onToggleReminder,
  onOpenSession,
}: {
  lang: AppLanguage;
  copy: LiveScheduleCopy;
  timetable: TimetableSession[];
  reminders: string[];
  onToggleReminder: (id: string, dayLabel: string, time: string) => void;
  onOpenSession: (slot: TimetableSession) => void;
}) {
  if (timetable.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 text-sm text-[var(--sn-text-secondary)]">
        {copy.emptySessionsHint}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {timetable.map((slot) => {
        const reminded = reminders.includes(slot.id);
        const dayLabel = DAY_LABELS[slot.day][lang];
        return (
          <article
            key={slot.id}
            className={`flex flex-col justify-between rounded-3xl border p-4 shadow-xs ${
              slot.isLiveNow
                ? "border-2 border-[var(--sn-primary)] bg-[var(--sn-olive)]/60"
                : "border-[var(--sn-border)] bg-white"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[var(--sn-primary)] px-2.5 py-1 text-xs font-extrabold text-white">
                  {dayLabel} • {slot.time}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
                  {formatGrade(lang, slot.grade)} •{" "}
                  {formatSubject(lang, slot.subject)}
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-extrabold text-[var(--sn-text-main)]">
                {slot.localizedTopic[lang]}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--sn-text-muted)]">
                {slot.teacher} • {slot.localizedMedium[lang]} • {slot.channel}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => onToggleReminder(slot.id, dayLabel, slot.time)}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  reminded
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                <Bell className="h-3.5 w-3.5" />
                <span>{reminded ? copy.reminderOnBtn : copy.remindMeBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenSession(slot)}
                className="rounded-xl bg-[var(--sn-primary)] px-4 py-1.5 text-xs font-bold text-white"
              >
                {slot.isLiveNow ? copy.joinLiveBtn : copy.openStreamBtn}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function RecordingCards({
  lang,
  copy,
  recordings,
}: {
  lang: AppLanguage;
  copy: LiveScheduleCopy;
  recordings: RecordedSession[];
}) {
  if (recordings.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 text-sm text-[var(--sn-text-secondary)]">
        {copy.emptyRecordingsHint}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {recordings.map((rec) => (
        <article
          key={rec.id}
          className="flex flex-col justify-between rounded-3xl border border-[var(--sn-border)] bg-white p-5 shadow-xs"
        >
          <div>
            <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-bold text-[var(--sn-primary)]">
              {formatGrade(lang, rec.grade)} •{" "}
              {formatSubject(lang, rec.subject)}
            </span>
            <h3 className="mt-2.5 text-base font-extrabold text-[var(--sn-text-main)]">
              {rec.localizedTitle[lang]}
            </h3>
            <p className="mt-1 text-xs text-[var(--sn-text-muted)]">
              {rec.teacher} • {rec.localizedRecordedOn[lang]} •{" "}
              {rec.localizedDuration[lang]}
            </p>
          </div>
          <div className="mt-4 border-t border-slate-100 pt-3">
            <Link
              to="/live"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--sn-primary)] px-4 py-2 text-xs font-bold text-white"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{copy.watchRecordedBtn}</span>
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
