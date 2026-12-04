import { useMemo, useState } from "react";
import type { AiyoGrade, AiyoQuiz } from "@repo/contracts";
import { SearchX } from "lucide-react";
import type { AudienceFilter } from "./catalogue";
import { AiyoQuizFilterBar, type QuizStatusFilter } from "./quiz-filter-bar";
import { AiyoQuizLibraryCard } from "./quiz-library-card";
import { AiyoLibraryEmpty } from "./studio-library-empty";
import { AiyoStudioHero } from "./studio-library-hero";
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
  onReport: (id: string) => void;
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
  onReport,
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
    <div className="w-full space-y-5" data-testid="aiyoquiz-library">
      <AiyoStudioHero
        copy={copy}
        studio={studio}
        counts={counts}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onCreate={onCreate}
        onImportJson={onImportJson}
      />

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
        <AiyoLibraryEmpty
          copy={copy}
          onCreate={onCreate}
          onImportJson={onImportJson}
        />
      ) : !filtered.length ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--as-line)] bg-white p-10 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--as-stage)] text-[var(--as-muted)]">
            <SearchX className="size-5" aria-hidden />
          </span>
          <p className="text-base font-medium text-[var(--as-muted)]">
            {studio.noMatches}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-10 rounded-xl border border-[var(--as-line)] bg-white px-4 text-sm font-semibold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)]"
            >
              {studio.clearFilters}
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 px-1">
            <p className="text-sm font-semibold text-[var(--as-muted)]">
              {studio.showingCount.replace("{count}", String(filtered.length))}
            </p>
            {counts.ready > 0 ? (
              <span className="hidden items-center gap-1.5 text-xs font-semibold text-[var(--as-muted)] sm:inline-flex">
                <span className="size-1.5 rounded-full bg-[var(--as-green)]" />
                {counts.ready} ready to host
              </span>
            ) : null}
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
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
                onReport={onReport}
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
