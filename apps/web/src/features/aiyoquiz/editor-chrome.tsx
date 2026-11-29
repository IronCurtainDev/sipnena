import { AIYO_GRADES, AIYO_SUBJECTS, type AiyoGrade } from "@repo/contracts";
import { ArrowLeft, Play, Save } from "lucide-react";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";
import type { AiyoSubject } from "./types";

type EditorChromeProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  title: string;
  grade: AiyoGrade;
  subject: AiyoSubject;
  status: "draft" | "ready";
  dirty: boolean;
  busy?: boolean;
  onTitle: (value: string) => void;
  onGrade: (value: AiyoGrade) => void;
  onSubject: (value: AiyoSubject) => void;
  onStatus: (value: "draft" | "ready") => void;
  onBack: () => void;
  onSave: () => void;
  onPresent: () => void;
};

export function AiyoEditorChrome({
  copy,
  studio,
  title,
  grade,
  subject,
  status,
  dirty,
  busy,
  onTitle,
  onGrade,
  onSubject,
  onStatus,
  onBack,
  onSave,
  onPresent,
}: EditorChromeProps) {
  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--as-line)] bg-white px-3 py-2.5 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-[var(--as-muted)] hover:bg-[var(--as-track)] hover:text-[var(--as-ink)]"
          onClick={onBack}
        >
          <ArrowLeft className="size-4" aria-hidden />
          <span className="hidden sm:inline">{copy.back}</span>
        </button>
        <input
          className="min-h-10 min-w-0 flex-1 rounded-lg px-2 text-base font-bold text-[var(--as-ink)] outline-none focus:bg-[var(--as-stage)] focus:ring-1 focus:ring-[var(--as-pink)]"
          value={title}
          maxLength={200}
          placeholder="Untitled quiz"
          aria-label={copy.quizTitle}
          onChange={(event) => onTitle(event.target.value)}
        />
        {dirty ? (
          <span className="hidden shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 md:inline">
            {studio.unsaved}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          className="min-h-10 rounded-xl border border-[var(--as-line)] bg-white px-2.5 text-sm font-medium"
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
          className="min-h-10 rounded-xl border border-[var(--as-line)] bg-white px-2.5 text-sm font-medium"
          aria-label={copy.subject}
          value={subject}
          onChange={(event) => onSubject(event.target.value as AiyoSubject)}
        >
          {AIYO_SUBJECTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <div
          role="group"
          aria-label={studio.quizStatus}
          data-testid="aiyoquiz-editor-status"
          className="inline-flex rounded-xl border border-[var(--as-line)] bg-[var(--as-track)] p-0.5"
        >
          <button
            type="button"
            aria-pressed={status === "draft"}
            onClick={() => onStatus("draft")}
            className={`min-h-9 rounded-lg px-3 text-xs font-bold transition-colors ${
              status === "draft"
                ? "bg-amber-100 text-amber-950 shadow-xs"
                : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
            }`}
          >
            {studio.statusDraft}
          </button>
          <button
            type="button"
            aria-pressed={status === "ready"}
            onClick={() => onStatus("ready")}
            className={`min-h-9 rounded-lg px-3 text-xs font-bold transition-colors ${
              status === "ready"
                ? "bg-[var(--as-green)] text-white shadow-xs"
                : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
            }`}
          >
            {studio.statusReady}
          </button>
        </div>

        <button
          type="button"
          disabled={busy}
          data-testid="aiyoquiz-save"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-white px-4 text-sm font-bold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)] disabled:opacity-50"
          onClick={onSave}
        >
          <Save className="size-4" aria-hidden />
          {status === "ready" ? copy.saveReady : copy.saveDraft}
        </button>

        <button
          type="button"
          disabled={busy}
          data-testid="aiyoquiz-present"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--as-pink)] px-5 text-sm font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
          onClick={onPresent}
        >
          <Play className="size-4" aria-hidden />
          {studio.present}
        </button>
      </div>
    </header>
  );
}
