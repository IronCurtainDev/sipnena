import { Download, FileText } from "lucide-react";
import type { LessonFileItem } from "./course-lesson-model";

interface PlaylistNotesTabProps {
  onToast?: (msg: string) => void;
  items?: LessonFileItem[];
  emptyLabel?: string;
}

export function PlaylistNotesTab({
  onToast,
  items = [],
  emptyLabel,
}: PlaylistNotesTabProps) {
  if (items.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-sm text-[var(--nl-text-secondary)]">
        {emptyLabel ?? "No downloadable files yet."}
      </p>
    );
  }
  return (
    <ul className="space-y-1.5">
      {items.map((note) => {
        const hasUrl = Boolean(note.url);
        const cls =
          "flex min-h-[54px] w-full items-center gap-3 rounded-xl border border-[var(--nl-border)]/70 px-3 py-2 text-left transition hover:bg-[var(--nl-cream)]";
        const content = (
          <>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--nl-olive)] text-[var(--nl-primary)]">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-[var(--nl-text-main)]">
                {note.title}
              </span>
              <span className="block truncate text-xs text-[var(--nl-text-muted)]">
                {note.meta}
              </span>
            </span>
            <Download
              className="h-4 w-4 shrink-0 text-[var(--nl-primary)]"
              aria-hidden="true"
            />
          </>
        );
        return (
          <li key={note.id}>
            {hasUrl ? (
              <a
                href={note.url}
                download={note.fileName ?? note.title}
                onClick={() => onToast?.(`Downloading ${note.title}…`)}
                className={cls}
              >
                {content}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onToast?.(`Opening ${note.title}…`)}
                className={cls}
              >
                {content}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
