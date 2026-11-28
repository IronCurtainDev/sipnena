import { useState } from "react";
import type { AiyoQuiz } from "@repo/contracts";
import type { AiyoCopy } from "./strings";

type QuizLibraryProps = {
  copy: AiyoCopy;
  quizzes: AiyoQuiz[];
  busyId?: string | null;
  onCreate: () => void;
  onImportJson: () => void;
  onEdit: (id: string) => void;
  onHost: (id: string) => void;
  onDelete: (id: string) => void;
};

function QuizLink({ copy, code }: { copy: AiyoCopy; code: string }) {
  const [copied, setCopied] = useState(false);
  const path = `/aiyoquiz/join?code=${code}`;
  return (
    <button
      type="button"
      className="mt-3 block max-w-full truncate text-left text-sm font-semibold text-[var(--as-pink)]"
      onClick={() => {
        void navigator.clipboard
          .writeText(`${window.location.origin}${path}`)
          .then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          });
      }}
    >
      {copied ? copy.linkCopied : path}
    </button>
  );
}

export function AiyoQuizLibrary({
  copy,
  quizzes,
  busyId,
  onCreate,
  onImportJson,
  onEdit,
  onHost,
  onDelete,
}: QuizLibraryProps) {
  return (
    <div className="w-full space-y-6" data-testid="aiyoquiz-library">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[var(--as-ink)] sm:text-4xl">
            {copy.library}
          </h1>
          <p className="mt-2 text-lg text-[var(--as-muted)]">{copy.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="aiyoquiz-import-json"
            className="min-h-12 rounded-xl border border-[var(--as-line)] bg-white px-5 text-sm font-bold"
            onClick={onImportJson}
          >
            {copy.importJson}
          </button>
          <button
            type="button"
            data-testid="aiyoquiz-create"
            className="min-h-12 rounded-xl bg-[var(--as-pink)] px-5 text-sm font-bold text-white"
            onClick={onCreate}
          >
            {copy.create}
          </button>
        </div>
      </div>

      {!quizzes.length ? (
        <p className="rounded-2xl border border-dashed border-[var(--as-line)] bg-white p-12 text-center text-lg text-[var(--as-muted)]">
          {copy.empty}
        </p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {quizzes.map((quiz) => (
            <li
              key={quiz.id}
              className="flex min-h-[14rem] flex-col gap-4 rounded-2xl border border-[var(--as-line)] bg-white p-5"
            >
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--as-muted)]">
                  {quiz.status}
                </p>
                <p className="mt-2 text-2xl font-extrabold leading-tight text-[var(--as-ink)]">
                  {quiz.title}
                </p>
                <p className="mt-3 text-sm font-semibold text-[var(--as-muted)]">
                  Grade {quiz.grade} · {quiz.subject} · {quiz.questionCount}{" "}
                  slides
                </p>
                <QuizLink copy={copy} code={quiz.joinCode} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={quiz.status !== "ready" || busyId === quiz.id}
                  className="min-h-12 flex-1 rounded-xl bg-[var(--as-pink)] px-4 text-sm font-bold text-white disabled:opacity-50"
                  onClick={() => onHost(quiz.id)}
                >
                  {copy.host}
                </button>
                <button
                  type="button"
                  className="min-h-12 rounded-xl border border-[var(--as-line)] px-4 text-sm font-semibold"
                  onClick={() => onEdit(quiz.id)}
                >
                  {copy.edit}
                </button>
                <button
                  type="button"
                  disabled={busyId === quiz.id}
                  className="min-h-12 rounded-xl px-4 text-sm font-semibold text-red-700"
                  onClick={() => onDelete(quiz.id)}
                >
                  {copy.delete}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
