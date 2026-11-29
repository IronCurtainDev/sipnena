import type { DraftQuestion } from "./draft-question";
import { AiyoOptionEditorList } from "./option-editor-list";
import { AiyoQuestionTimingPanel } from "./question-timing-panel";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";

type ContentPanelProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  question: DraftQuestion;
  slideCount: number;
  onChange: (patch: Partial<DraftQuestion>) => void;
  onApplyTimingAll: () => void;
};

export function AiyoBuilderContentPanel({
  copy,
  studio,
  question,
  slideCount,
  onChange,
  onApplyTimingAll,
}: ContentPanelProps) {
  const switchKind = (kind: DraftQuestion["kind"]) => {
    if (kind === question.kind) return;
    if (kind === "word_cloud") {
      onChange({ kind: "word_cloud", fasterAnswers: false });
      return;
    }
    onChange({
      kind: "mcq",
      options: question.options.length >= 2 ? question.options : ["", ""],
      correctIndex: 0,
      fasterAnswers: true,
    });
  };

  return (
    <aside
      className="flex min-h-0 w-full shrink-0 flex-col gap-5 overflow-y-auto border-[var(--as-line)] bg-white p-4 pb-24 lg:w-[24rem] lg:border-l lg:pb-4"
      data-testid="aiyoquiz-content-panel"
    >
      <div className="space-y-1.5">
        <p className="text-xs font-bold tracking-wide text-[var(--as-muted)] uppercase">
          {studio.slideType}
        </p>
        <div
          role="group"
          aria-label={studio.slideType}
          className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--as-line)] bg-[var(--as-track)] p-1"
        >
          {(
            [
              ["mcq", copy.kindMcq],
              ["word_cloud", copy.kindWord],
            ] as const
          ).map(([kind, label]) => (
            <button
              key={kind}
              type="button"
              aria-pressed={question.kind === kind}
              onClick={() => switchKind(kind)}
              className={`min-h-9 rounded-lg px-2.5 text-xs font-bold transition-colors ${
                question.kind === kind
                  ? "bg-white text-[var(--as-ink)] shadow-xs"
                  : "text-[var(--as-muted)] hover:text-[var(--as-ink)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="flex items-center justify-between text-xs font-bold tracking-wide text-[var(--as-muted)] uppercase">
          <span>{copy.prompt}</span>
          <span>{question.prompt.length}/500</span>
        </span>
        <textarea
          className="min-h-22 w-full resize-y rounded-xl border border-[var(--as-line)] px-3 py-2 text-sm outline-none focus:border-[var(--as-pink)]"
          maxLength={500}
          placeholder="Type your question here…"
          value={question.prompt}
          onChange={(event) => onChange({ prompt: event.target.value })}
        />
      </label>

      {question.kind === "mcq" ? (
        <>
          <AiyoOptionEditorList
            studio={studio}
            options={question.options}
            correctIndex={question.correctIndex}
            onChange={onChange}
          />
          <label className="block space-y-1.5 border-t border-[var(--as-line)] pt-4">
            <span className="flex items-center justify-between text-xs font-bold tracking-wide text-[var(--as-muted)] uppercase">
              <span>{copy.explanation}</span>
              <span>{question.explanation.length}/1000</span>
            </span>
            <textarea
              className="min-h-20 w-full resize-y rounded-xl border border-[var(--as-line)] px-3 py-2 text-sm outline-none focus:border-[var(--as-pink)]"
              maxLength={1000}
              placeholder="Explain why the answer is right (shown in review)…"
              value={question.explanation}
              onChange={(event) =>
                onChange({ explanation: event.target.value })
              }
            />
          </label>
        </>
      ) : null}

      <AiyoQuestionTimingPanel
        studio={studio}
        question={question}
        slideCount={slideCount}
        onChange={onChange}
        onApplyTimingAll={onApplyTimingAll}
      />
    </aside>
  );
}
