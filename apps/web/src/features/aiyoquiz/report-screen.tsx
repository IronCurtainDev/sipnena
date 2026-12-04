import { useEffect, useMemo, useState } from "react";
import type { AiyoSessionReport, AiyoSessionSummary } from "@repo/contracts";
import { ArrowLeft, BarChart3, CalendarDays, Users } from "lucide-react";
import { getAiyoSessionReport, listAiyoQuizSessions } from "./api";
import { AiyoReportQuestionCard } from "./report-question-card";
import type { AiyoStudioCopy } from "./studio-strings";

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

export function AiyoQuizReportScreen({
  quizId,
  quizTitle,
  initialSessionId,
  studio,
  onBack,
}: {
  quizId: string;
  quizTitle: string;
  initialSessionId?: string;
  studio: AiyoStudioCopy;
  onBack: () => void;
}) {
  const [sessions, setSessions] = useState<AiyoSessionSummary[]>([]);
  const [sessionsLoaded, setSessionsLoaded] = useState(false);
  const [selected, setSelected] = useState(initialSessionId ?? "");
  const [report, setReport] = useState<AiyoSessionReport | null>(null);
  const [error, setError] = useState<{
    scope: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void listAiyoQuizSessions(quizId)
      .then((rows) => {
        if (cancelled) return;
        setSessions(rows);
        setSelected((current) => current || rows[0]?.id || "");
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError({
            scope: "sessions",
            message:
              err instanceof Error ? err.message : "Could not load report",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setSessionsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [quizId]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    void getAiyoSessionReport(selected)
      .then((data) => {
        if (!cancelled) setReport(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError({
            scope: selected,
            message:
              err instanceof Error ? err.message : "Could not load report",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const activeError =
    error && (error.scope === "sessions" || error.scope === selected)
      ? error.message
      : "";
  const reportReady = Boolean(selected) && report?.session.id === selected;
  const loading =
    (!sessionsLoaded && !activeError) ||
    (Boolean(selected) && !reportReady && !activeError);
  const activeReport = reportReady ? report : null;

  const summary = useMemo(() => {
    const results = activeReport?.results ?? [];
    const average = results.length
      ? Math.round(
          results.reduce((total, row) => total + row.score, 0) / results.length,
        )
      : 0;
    return {
      students: results.length,
      questions: activeReport?.questions.length ?? 0,
      average,
    };
  }, [activeReport]);

  return (
    <div className="w-full space-y-5" data-testid="aiyoquiz-report">
      <section className="relative overflow-hidden rounded-3xl bg-[var(--as-ink)] px-5 py-6 text-white shadow-[0_24px_60px_-36px_rgba(26,26,26,0.6)] sm:px-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 right-0 size-72 rounded-full bg-[var(--as-pink)]/25 blur-3xl"
        />
        <div className="relative">
          <button
            type="button"
            data-testid="aiyoquiz-report-back"
            onClick={onBack}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 text-xs font-bold text-white/85 hover:bg-white/15"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            {studio.reportBack}
          </button>
          <p className="mt-4 text-xs font-bold tracking-[0.2em] text-white/45 uppercase">
            {studio.reportTitle}
          </p>
          <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
            {quizTitle}
          </h1>
          <p className="mt-1 text-sm text-white/55">
            Finished {formatDate(activeReport?.session.endedAt ?? null)}
          </p>

          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {[
              {
                label: studio.reportStudents,
                value: summary.students,
                icon: <Users className="size-3.5" aria-hidden />,
              },
              {
                label: studio.reportQuestions,
                value: summary.questions,
                icon: <BarChart3 className="size-3.5" aria-hidden />,
              },
              {
                label: studio.reportAverage,
                value: summary.average,
                icon: <CalendarDays className="size-3.5" aria-hidden />,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3"
              >
                <span className="flex items-center gap-1.5 text-xs font-bold text-white/45">
                  {item.icon}
                  {item.label}
                </span>
                <span className="mt-1 block text-2xl font-black text-white">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {sessions.length > 1 || (sessions.length === 1 && !selected) ? (
        <label className="flex flex-col gap-1 text-sm font-bold text-[var(--as-ink)] sm:flex-row sm:items-center sm:gap-3">
          {studio.reportSelectSession}
          <select
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="min-h-11 rounded-xl border border-[var(--as-line)] bg-white px-3 text-sm font-semibold text-[var(--as-ink)]"
          >
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {formatDate(session.endedAt)} · {session.playerCount}{" "}
                {studio.reportStudents}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {activeError ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
          {activeError}
        </p>
      ) : null}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl border border-[var(--as-line)] bg-white"
            />
          ))}
        </div>
      ) : !selected ? (
        <div className="rounded-2xl border border-dashed border-[var(--as-line)] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[var(--as-muted)]">
            {studio.reportNoSessions}
          </p>
        </div>
      ) : activeReport && !activeReport.questions.length ? (
        <div className="rounded-2xl border border-dashed border-[var(--as-line)] bg-white p-10 text-center">
          <p className="text-base font-semibold text-[var(--as-muted)]">
            {studio.reportNoQuestions}
          </p>
        </div>
      ) : activeReport ? (
        <ul className="space-y-3">
          {activeReport.questions.map((question) => (
            <AiyoReportQuestionCard
              key={question.index}
              question={question}
              studio={studio}
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
