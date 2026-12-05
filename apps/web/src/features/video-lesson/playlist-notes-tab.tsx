import type { LessonFileItem } from "./course-lesson-model";

interface PlaylistNotesTabProps {
  onToast?: (msg: string) => void;
  items?: LessonFileItem[];
  emptyLabel?: string;
}

const LESSON_NOTES: LessonFileItem[] = [
  { id: "n1", title: "1. Light rays & sources", meta: "PDF · 1.2 MB" },
  { id: "n2", title: "2. Laws of reflection", meta: "PDF · 1.5 MB" },
  { id: "n3", title: "3. Spherical mirrors worksheet", meta: "PDF · 2.1 MB" },
  { id: "n4", title: "4. Concave formula (f = R/2)", meta: "PDF · 1.8 MB" },
  { id: "n5", title: "5. Convex mirrors", meta: "PDF · 1.4 MB" },
];

export function PlaylistNotesTab({
  onToast,
  items,
  emptyLabel,
}: PlaylistNotesTabProps) {
  const notes = items ?? LESSON_NOTES;
  if (notes.length === 0) {
    return (
      <p className="px-3 py-4 text-base text-[var(--sn-text-secondary)]">
        {emptyLabel}
      </p>
    );
  }
  return (
    <ul className="max-h-[560px] space-y-1 overflow-y-auto pr-1">
      {notes.map((note) => {
        const hasDataUrl = Boolean(note.url && note.url.startsWith("data:"));
        const inner = (
          <>
            <span className="text-sm font-bold text-[var(--sn-text-main)]">
              {note.title}
            </span>
            <span className="text-sm text-[var(--sn-text-muted)]">
              {note.meta} · Download
            </span>
          </>
        );
        const cls =
          "flex min-h-[56px] w-full flex-col items-start justify-center rounded-xl px-3 py-2 text-left transition hover:bg-[var(--sn-cream)]";
        return (
          <li key={note.id}>
            {hasDataUrl ? (
              <a
                href={note.url}
                download={note.fileName ?? note.title}
                onClick={() => onToast?.(`Downloading ${note.title}…`)}
                className={cls}
              >
                {inner}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onToast?.(`Downloading ${note.title}…`)}
                className={cls}
              >
                {inner}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
