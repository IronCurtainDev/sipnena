import { useMemo, useState } from "react";
import type { AiyoGrade, AiyoQuiz } from "@repo/contracts";
import { FileJson, Plus, RefreshCw } from "lucide-react";
import type { AudienceFilter } from "./catalogue";
import { AiyoQuizFilterBar, type QuizStatusFilter } from "./quiz-filter-bar";
import { AiyoQuizLibraryCard } from "./quiz-library-card";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";
import type { AiyoSubject } from "./types";

type QuizLibraryProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  quizzes: AiyoQuiz[];
  audience: AudienceFilter;
  gradeFilter: "all" | AiyoGrade;
  subjectFilter: "all" | AiyoSubject;
  onAudience: (value: AudienceFilter) => void;
  onGradeFilter: (value: "all" | AiyoGrade) => void;
  onSubjectFilter: (value: "all" | AiyoSubject) => void;
  busyId?: string | null;
  statusBusyId?: string | null;
  refreshing?: boolean;
  hasMore?: boolean;
  loadingMore?: boolean;
  onRefresh?: () => void;
  onLoadMore?: () => void;
  onCreate: () => void;
  onImportJson: () => void;
  onStatusChange: (id: string, status: "draft" | "ready") => void;
  onEdit: (id: string) => void;
  onHost: (id: string) => void;
  onEndSession: (quizId: string, sessionId: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => Promise<boolean>;
};

export function AiyoQuizLibrary({
  copy,
  studio,
  quizzes,
  audience,
  gradeFilter,
  subjectFilter,
  onAudience,
  onGradeFilter,
  onSubjectFilter,
  busyId,
  statusBusyId,
  refreshing,
  hasMore,
  loadingMore,
  onRefresh,
  onLoadMore,
  onCreate,
  onImportJson,
  onStatusChange,
  onEdit,
  onHost,
  onEndSession,
  onDuplicate,
  onDelete,
}: QuizLibraryProps) {
  const [statusFilter, setStatusFilter] = useState<QuizStatusFilter>("all");
  const [search, setSearch] = useState("");

  const counts = useMemo(() => {
    let ready = 0;
    let draft = 0;
    let presenting = 0;
    for (const quiz of quizzes) {
      if (quiz.status === "ready") ready += 1;
      else draft += 1;
      if (quiz.liveSession) presenting += 1;
    }
    return { all: quizzes.length, ready, draft, presenting };
  }, [quizzes]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return quizzes.filter((quiz) => {
      if (statusFilter !== "all" && quiz.status !== statusFilter) return false;
      if (
        query &&
        !quiz.title.toLowerCase().includes(query) &&
        !quiz.joinCode.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [quizzes, statusFilter, search]);

  const hasFilters =
    statusFilter !== "all" ||
    audience !== "all" ||
    gradeFilter !== "all" ||
    subjectFilter !== "all" ||
    search.trim().length > 0;

  const resetFilters = () => {
    setStatusFilter("all");
    onAudience("all");
    onGradeFilter("all");
    onSubjectFilter("all");
    setSearch("");
  };

  return (
    <div className="w-full space-y-6" data-testid="aiyoquiz-library">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold text-[var(--as-ink)] sm:text-4xl">
              {copy.library}
            </h1>
            {counts.presenting > 0 ? (
              <span
                data-testid="aiyoquiz-library-presenting-count"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--as-pink-soft)] px-3 py-1 text-xs font-bold text-[var(--as-pink)]"
              >
                <span className="size-2 animate-pulse rounded-full bg-[var(--as-pink)]" />
                {counts.presenting} {studio.presenting.toLowerCase()}
              </span>
            ) : null}
          </div>
          <p className="mt-1.5 text-base text-[var(--as-muted)]">
            {copy.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {onRefresh && quizzes.length > 0 ? (
            <button
              type="button"
              disabled={refreshing}
              data-testid="aiyoquiz-refresh"
              aria-label={studio.refreshLive}
              title={studio.refreshLive}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--as-line)] bg-white px-4 text-sm font-semibold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)] disabled:opacity-60"
              onClick={onRefresh}
            >
              <RefreshCw
                className={`size-4 text-[var(--as-muted)] ${refreshing ? "animate-spin" : ""}`}
                aria-hidden
              />
              <span className="hidden sm:inline">{studio.refreshLive}</span>
            </button>
          ) : null}
          <button
            type="button"
            data-testid="aiyoquiz-import-json"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--as-line)] bg-white px-5 text-sm font-bold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)]"
            onClick={onImportJson}
          >
            <FileJson className="size-4 text-[var(--as-pink)]" aria-hidden />
            {copy.importJson}
          </button>
          <button
            type="button"
            data-testid="aiyoquiz-create"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--as-pink)] px-5 text-sm font-bold text-white transition-transform active:scale-[0.98]"
            onClick={onCreate}
          >
            <Plus className="size-4" aria-hidden />
            {copy.create}
          </button>
        </div>
      </div>

      {quizzes.length > 0 || hasFilters ? (
        <AiyoQuizFilterBar
          copy={copy}
          studio={studio}
          counts={counts}
          statusFilter={statusFilter}
          audience={audience}
          gradeFilter={gradeFilter}
          subjectFilter={subjectFilter}
          search={search}
          onStatusFilter={setStatusFilter}
          onAudience={onAudience}
          onGradeFilter={onGradeFilter}
          onSubjectFilter={onSubjectFilter}
          onSearch={setSearch}
        />
      ) : null}

      {!quizzes.length && !hasFilters ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-[var(--as-line)] bg-white p-12 text-center">
          <p className="max-w-md text-lg font-medium text-[var(--as-muted)]">
            {copy.empty}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--as-pink)] px-5 text-sm font-bold text-white"
            >
              <Plus className="size-4" aria-hidden />
              {copy.create}
            </button>
            <button
              type="button"
              onClick={onImportJson}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--as-line)] bg-white px-5 text-sm font-bold text-[var(--as-ink)]"
            >
              <FileJson className="size-4 text-[var(--as-pink)]" aria-hidden />
              {copy.importJson}
            </button>
          </div>
        </div>
      ) : !filtered.length ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--as-line)] bg-white p-10 text-center">
          <p className="text-base font-medium text-[var(--as-muted)]">
            {studio.noMatches}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-10 rounded-xl border border-[var(--as-line)] px-4 text-sm font-semibold text-[var(--as-ink)] hover:bg-[var(--as-track)]"
            >
              {studio.clearFilters}
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <p className="text-sm font-medium text-[var(--as-muted)]">
            {studio.showingCount.replace("{count}", String(filtered.length))}
          </p>
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filtered.map((quiz) => (
              <AiyoQuizLibraryCard
                key={quiz.id}
                copy={copy}
                studio={studio}
                quiz={quiz}
                busy={busyId === quiz.id}
                statusBusy={statusBusyId === quiz.id}
                onStatusChange={onStatusChange}
                onEdit={onEdit}
                onHost={onHost}
                onEndSession={onEndSession}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
              />
            ))}
          </ul>
          {hasMore && onLoadMore ? (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={onLoadMore}
                className="min-h-11 rounded-xl border border-[var(--as-line)] bg-white px-6 text-sm font-bold text-[var(--as-ink)] hover:bg-[var(--as-track)] disabled:opacity-60"
              >
                {loadingMore ? copy.loading : studio.loadMore}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
