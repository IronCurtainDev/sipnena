import { useState, type FormEvent } from "react";
import { Check, Save } from "lucide-react";

interface LessonNotesTabProps {
  lessonKey?: string;
  savedNote?: string | null;
  onSaveNote?: (note: string) => Promise<void> | void;
  savingNote?: boolean;
  onToast: (msg: string) => void;
  revisionNotes?: { title: string; body: string }[];
  emptyLabel?: string;
}

export function LessonNotesTab({
  lessonKey,
  savedNote,
  onSaveNote,
  savingNote = false,
  onToast,
  revisionNotes = [],
  emptyLabel,
}: LessonNotesTabProps) {
  const syncKey = `${lessonKey ?? ""}:${savedNote ?? ""}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  const [draft, setDraft] = useState(savedNote ?? "");
  const [lastSaved, setLastSaved] = useState(savedNote ?? "");

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    setDraft(savedNote ?? "");
    setLastSaved(savedNote ?? "");
  }

  const isDirty = draft.trim() !== lastSaved.trim();

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (onSaveNote) {
      await onSaveNote(cleaned);
      setLastSaved(cleaned);
      return;
    }
    setLastSaved(cleaned);
    onToast("Note saved.");
  };

  return (
    <div className="space-y-6">
      <section className="space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--nl-text-main)]">
            My study notes
          </h3>
          {!isDirty && lastSaved ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Saved to your study record
            </span>
          ) : null}
        </div>
        <p className="text-xs text-[var(--nl-text-secondary)]">
          Jot down formulas, definitions, or questions to revise before exams.
          Notes stay linked to this lesson across sessions.
        </p>
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            placeholder="Write your key takeaways for this lesson…"
            className="w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)]/35 px-4 py-3 text-sm text-[var(--nl-text-main)] outline-none focus:border-[var(--nl-primary)] focus:bg-[var(--nl-surface)]"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--nl-text-muted)]">
              {draft.length} characters
            </span>
            <button
              type="submit"
              disabled={!isDirty || savingNote}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-[var(--nl-cream)] transition hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{savingNote ? "Saving…" : "Save notes"}</span>
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5">
        <h3 className="text-base font-bold text-[var(--nl-text-main)]">
          Key revision points
        </h3>
        {revisionNotes.length === 0 ? (
          <p className="text-sm text-[var(--nl-text-secondary)]">
            {emptyLabel ?? "No revision points added for this lesson yet."}
          </p>
        ) : (
          <ol className="space-y-3">
            {revisionNotes.map((point, index) => (
              <li
                key={`${point.title}-${index}`}
                className="border-t border-[var(--nl-border)] pt-3 first:border-t-0 first:pt-0"
              >
                <p className="text-sm font-bold text-[var(--nl-primary)]">
                  {index + 1}. {point.title.replace(/^\d+\.\s*/, "")}
                </p>
                <p className="mt-1 max-w-prose text-sm leading-relaxed text-[var(--nl-text-secondary)]">
                  {point.body}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
