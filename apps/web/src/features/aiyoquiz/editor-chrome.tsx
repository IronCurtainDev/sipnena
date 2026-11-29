import {
  AIYO_GRADES,
  type AiyoGrade,
  type AiyoLearnerGroup,
} from "@repo/contracts";
import { ArrowLeft, Play, Save } from "lucide-react";
import { subjectsFor } from "./catalogue";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";
import type { AiyoSubject } from "./types";

type EditorChromeProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  title: string;
  grade: AiyoGrade;
  learnerGroup: AiyoLearnerGroup;
  subject: AiyoSubject;
  status: "draft" | "ready";
  dirty: boolean;
  busy?: boolean;
  onTitle: (value: string) => void;
  onGrade: (value: AiyoGrade) => void;
  onLearnerGroup: (value: AiyoLearnerGroup) => void;
  onSubject: (value: AiyoSubject) => void;
  onStatus: (value: "draft" | "ready") => void;
  onBack: () => void;
  onSave: () => void;
  onPresent: () => void;
};

function MetaControls({
  copy,
  studio,
  grade,
  learnerGroup,
  subject,
  status,
  onGrade,
  onLearnerGroup,
  onSubject,
  onStatus,
}: Pick<
  EditorChromeProps,
  | "copy"
  | "studio"
  | "grade"
  | "learnerGroup"
  | "subject"
  | "status"
  | "onGrade"
  | "onLearnerGroup"
  | "onSubject"
  | "onStatus"
>) {
  return (
    <>
      <div
        role="group"
        aria-label={studio.pickAudience}
        data-testid="aiyoquiz-editor-audience"
        className="inline-flex shrink-0 rounded-xl border border-[var(--as-line)] bg-[var(--as-track)] p-0.5"
      >
        <button
          type="button"
          aria-pressed={learnerGroup === "school"}
          data-testid="aiyoquiz-editor-school"
          onClick={() => onLearnerGroup("school")}
          className={`min-h-9 rounded-lg px-3 text-xs font-bold transition-colors ${
            learnerGroup === "school"
              ? "bg-white text-[var(--as-ink)] shadow-xs"
              : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
          }`}
        >
          {studio.audienceSchool}
        </button>
        <button
          type="button"
          aria-pressed={learnerGroup === "adult"}
          data-testid="aiyoquiz-editor-adult"
          onClick={() => onLearnerGroup("adult")}
          className={`min-h-9 rounded-lg px-3 text-xs font-bold transition-colors ${
            learnerGroup === "adult"
              ? "bg-white text-[var(--as-ink)] shadow-xs"
              : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
          }`}
        >
          {studio.audienceAdult}
        </button>
      </div>

      {learnerGroup === "school" ? (
        <select
          className="min-h-10 shrink-0 rounded-xl border border-[var(--as-line)] bg-white px-2.5 text-sm font-medium"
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
      ) : (
        <span
          data-testid="aiyoquiz-editor-adult-label"
          className="inline-flex min-h-10 shrink-0 items-center rounded-xl bg-[var(--as-stage)] px-3 text-sm font-semibold text-[var(--as-muted)]"
        >
          {studio.audienceAdult}
        </span>
      )}

      <select
        className="min-h-10 max-w-[10rem] shrink-0 rounded-xl border border-[var(--as-line)] bg-white px-2.5 text-sm font-medium sm:max-w-none"
        aria-label={copy.subject}
        value={subject}
        onChange={(event) => onSubject(event.target.value as AiyoSubject)}
      >
        {subjectsFor(learnerGroup, grade).map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <div
        role="group"
        aria-label={studio.quizStatus}
        data-testid="aiyoquiz-editor-status"
        className="inline-flex shrink-0 rounded-xl border border-[var(--as-line)] bg-[var(--as-track)] p-0.5"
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
    </>
  );
}

export function AiyoEditorChrome({
  copy,
  studio,
  title,
  grade,
  learnerGroup,
  subject,
  status,
  dirty,
  busy,
  onTitle,
  onGrade,
  onLearnerGroup,
  onSubject,
  onStatus,
  onBack,
  onSave,
  onPresent,
}: EditorChromeProps) {
  const meta = (
    <MetaControls
      copy={copy}
      studio={studio}
      grade={grade}
      learnerGroup={learnerGroup}
      subject={subject}
      status={status}
      onGrade={onGrade}
      onLearnerGroup={onLearnerGroup}
      onSubject={onSubject}
      onStatus={onStatus}
    />
  );

  return (
    <>
      <header className="shrink-0 border-b border-[var(--as-line)] bg-white">
        <div className="flex items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-4">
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
            <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
              {studio.unsaved}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto px-3 pb-2.5 lg:flex-wrap lg:justify-between lg:overflow-visible lg:px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex items-center gap-2 lg:flex-wrap">{meta}</div>
          <div className="hidden shrink-0 items-center gap-2 lg:flex">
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
        </div>
      </header>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--as-line)] bg-white/95 px-3 pt-2 backdrop-blur-sm lg:hidden pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-lg gap-2">
          <button
            type="button"
            disabled={busy}
            data-testid="aiyoquiz-save-mobile"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-white text-sm font-bold text-[var(--as-ink)] disabled:opacity-50"
            onClick={onSave}
          >
            <Save className="size-4" aria-hidden />
            {status === "ready" ? copy.saveReady : copy.saveDraft}
          </button>
          <button
            type="button"
            disabled={busy}
            data-testid="aiyoquiz-present-mobile"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--as-pink)] text-sm font-bold text-white disabled:opacity-50"
            onClick={onPresent}
          >
            <Play className="size-4" aria-hidden />
            {studio.present}
          </button>
        </div>
      </div>
    </>
  );
}
