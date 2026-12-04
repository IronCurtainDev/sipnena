import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  MessageCircleQuestion,
  Radio,
} from "lucide-react";
import { DAY_LABELS } from "@/features/live-schedule/strings";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import { localizeDoubt } from "@/lib/prototype-i18n";
import type { PrototypeDoubt, TeacherLiveSession } from "@/lib/prototype-state";

type SessionsPanelProps = {
  lang: AppLanguage;
  sessions: TeacherLiveSession[];
  title: string;
  manageLabel: string;
  emptyLabel: string;
};

export function TeacherSessionsPanel({
  lang,
  sessions,
  title,
  manageLabel,
  emptyLabel,
}: SessionsPanelProps) {
  return (
    <section className="flex flex-col rounded-3xl border border-[var(--sn-border)] bg-white p-5 shadow-[0_1px_2px_rgba(1,71,46,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100">
            <Radio className="size-4.5" aria-hidden />
          </span>
          <div>
            <h3 className="text-base font-extrabold text-[var(--sn-text-main)]">
              {title}
            </h3>
            <p className="text-xs font-semibold text-[var(--sn-text-muted)]">
              {sessions.length === 0
                ? "Nothing scheduled"
                : `${sessions.length} scheduled`}
            </p>
          </div>
        </div>
        <Link
          to="/teacher/schedule"
          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--sn-primary)] hover:underline"
        >
          {manageLabel.replace(/\s*→$/, "")}
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div className="mt-4 flex-1">
        {sessions.length === 0 ? (
          <div className="flex h-full min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-olive)]/25 p-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[var(--sn-primary)] shadow-xs">
              <CalendarDays className="size-5" aria-hidden />
            </span>
            <p className="max-w-xs text-xs font-semibold text-[var(--sn-text-secondary)]">
              {emptyLabel}
            </p>
            <Link
              to="/teacher/schedule"
              className="inline-flex min-h-10 items-center rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white transition-colors hover:bg-[var(--sn-primary-hover)]"
            >
              Schedule a session
            </Link>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {sessions.slice(0, 4).map((slot) => (
              <li
                key={slot.id}
                className="flex items-center gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-page-bg)]/60 p-3"
              >
                <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl bg-white text-[var(--sn-primary)] shadow-xs">
                  <span className="text-[10px] leading-none font-bold uppercase">
                    {(DAY_LABELS[slot.day]?.[lang] ?? slot.day).slice(0, 3)}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-none font-black">
                    {slot.time}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[var(--sn-text-main)]">
                    {slot.topic}
                  </p>
                  <p className="text-xs font-semibold text-[var(--sn-text-muted)]">
                    {formatGrade(lang, slot.grade)} · {slot.channel}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--sn-olive)] px-2.5 py-1 text-[11px] font-bold text-[var(--sn-primary)]">
                  Live
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

type DoubtsPanelProps = {
  lang: AppLanguage;
  doubts: PrototypeDoubt[];
  title: string;
  viewAllLabel: string;
  emptyLabel: string;
  answerLabel: string;
};

export function TeacherDoubtsPanel({
  lang,
  doubts,
  title,
  viewAllLabel,
  emptyLabel,
  answerLabel,
}: DoubtsPanelProps) {
  return (
    <section className="flex flex-col rounded-3xl border border-[var(--sn-border)] bg-white p-5 shadow-[0_1px_2px_rgba(1,71,46,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-800 ring-1 ring-amber-100">
            <MessageCircleQuestion className="size-4.5" aria-hidden />
          </span>
          <div>
            <h3 className="text-base font-extrabold text-[var(--sn-text-main)]">
              {title}
            </h3>
            <p className="text-xs font-semibold text-[var(--sn-text-muted)]">
              {doubts.length === 0
                ? "Queue clear"
                : `${doubts.length} waiting for reply`}
            </p>
          </div>
        </div>
        <Link
          to="/teacher/doubts"
          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--sn-primary)] hover:underline"
        >
          {viewAllLabel.replace(/\s*→$/, "")}
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div className="mt-4 flex-1">
        {doubts.length === 0 ? (
          <div className="flex h-full min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-olive)]/25 p-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-xs">
              <CheckCircle2 className="size-5" aria-hidden />
            </span>
            <p className="max-w-xs text-xs font-semibold text-[var(--sn-text-secondary)]">
              {emptyLabel}
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {doubts.slice(0, 3).map((doubt) => {
              const text = localizeDoubt(doubt, lang);
              return (
                <li
                  key={doubt.id}
                  className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-[var(--sn-text-main)]">
                        {doubt.studentName}
                      </p>
                      <p className="text-[11px] font-bold text-amber-800">
                        {formatSubject(lang, doubt.subject)}
                      </p>
                    </div>
                    <Link
                      to="/teacher/doubts"
                      className="inline-flex min-h-9 shrink-0 items-center rounded-lg bg-[var(--sn-primary)] px-3 text-xs font-bold text-white transition-colors hover:bg-[var(--sn-primary-hover)]"
                    >
                      {answerLabel}
                    </Link>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--sn-text-secondary)]">
                    {text.question}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
