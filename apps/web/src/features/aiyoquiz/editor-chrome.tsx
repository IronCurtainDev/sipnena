import { AIYO_GRADES, AIYO_SUBJECTS, type AiyoGrade } from "@repo/contracts";
import type { AiyoCopy } from "./strings";

type EditorChromeProps = {
  copy: AiyoCopy;
  title: string;
  grade: AiyoGrade;
  subject: (typeof AIYO_SUBJECTS)[number];
  busy?: boolean;
  onTitle: (value: string) => void;
  onGrade: (value: AiyoGrade) => void;
  onSubject: (value: (typeof AIYO_SUBJECTS)[number]) => void;
  onBack: () => void;
  onDraft: () => void;
  onPresent: () => void;
};

export function AiyoEditorChrome({
  copy,
  title,
  grade,
  subject,
  busy,
  onTitle,
  onGrade,
  onSubject,
  onBack,
  onDraft,
  onPresent,
}: EditorChromeProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--as-line)] bg-white px-3">
      <button
        type="button"
        className="min-h-10 shrink-0 rounded-lg px-2 text-sm font-semibold text-[var(--as-muted)]"
        onClick={onBack}
      >
        {copy.back}
      </button>
      <input
        className="min-h-10 min-w-0 flex-1 bg-transparent text-base font-semibold text-[var(--as-ink)] outline-none"
        value={title}
        placeholder="Untitled quiz"
        aria-label={copy.quizTitle}
        onChange={(event) => onTitle(event.target.value)}
      />
      <select
        className="min-h-10 rounded-lg border border-[var(--as-line)] bg-white px-2 text-sm"
        aria-label={copy.grade}
        value={grade}
        onChange={(event) => onGrade(Number(event.target.value) as AiyoGrade)}
      >
        {AIYO_GRADES.map((item) => (
          <option key={item} value={item}>
            Grade {item}
          </option>
        ))}
      </select>
      <select
        className="hidden min-h-10 rounded-lg border border-[var(--as-line)] bg-white px-2 text-sm sm:block"
        aria-label={copy.subject}
        value={subject}
        onChange={(event) =>
          onSubject(event.target.value as (typeof AIYO_SUBJECTS)[number])
        }
      >
        {AIYO_SUBJECTS.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={busy}
        className="min-h-10 rounded-lg px-3 text-sm font-semibold text-[var(--as-ink)] disabled:opacity-50"
        onClick={onDraft}
      >
        {copy.saveDraft}
      </button>
      <button
        type="button"
        disabled={busy}
        data-testid="aiyoquiz-present"
        className="min-h-10 rounded-full bg-[var(--as-pink)] px-5 text-sm font-bold text-white disabled:opacity-50"
        onClick={onPresent}
      >
        Present
      </button>
    </header>
  );
}
