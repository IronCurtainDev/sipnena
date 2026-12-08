import { ChevronRight, ClipboardCheck, Lock } from "lucide-react";

interface PlaylistQuizItem {
  id: string;
  title: string;
  meta: string;
  locked?: boolean;
}

interface PlaylistQuizzesTabProps {
  onSelectLesson: (id: string, isLocked?: boolean) => void;
  onToast?: (msg: string) => void;
  items?: PlaylistQuizItem[];
  emptyLabel?: string;
}

export function PlaylistQuizzesTab({
  onSelectLesson,
  onToast,
  items = [],
  emptyLabel,
}: PlaylistQuizzesTabProps) {
  if (items.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-sm text-[var(--nl-text-secondary)]">
        {emptyLabel ?? "No quizzes in this course yet."}
      </p>
    );
  }
  return (
    <ul className="space-y-1.5">
      {items.map((quiz) => (
        <li key={quiz.id}>
          <button
            type="button"
            onClick={() => {
              if (quiz.locked) {
                onToast?.("Complete earlier lessons to unlock this quiz.");
                return;
              }
              onSelectLesson(quiz.id);
            }}
            className={`flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-[var(--nl-border)]/70 px-3 py-2 text-left transition ${
              quiz.locked ? "opacity-60" : "hover:bg-[var(--nl-cream)]"
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--nl-olive)] text-[var(--nl-primary)]">
              {quiz.locked ? (
                <Lock className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-[var(--nl-text-main)]">
                {quiz.title}
              </span>
              <span className="block truncate text-xs text-[var(--nl-text-muted)]">
                {quiz.meta}
              </span>
            </span>
            <ChevronRight
              className="h-4 w-4 shrink-0 text-[var(--nl-text-muted)]"
              aria-hidden="true"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}
