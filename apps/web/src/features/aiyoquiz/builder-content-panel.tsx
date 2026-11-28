import { Check, Plus, Trash2 } from "lucide-react";
import type { AiyoCopy } from "./strings";
import type { DraftQuestion } from "./draft-question";

type ContentPanelProps = {
  copy: AiyoCopy;
  question: DraftQuestion;
  onChange: (patch: Partial<DraftQuestion>) => void;
};

export function AiyoBuilderContentPanel({
  copy,
  question,
  onChange,
}: ContentPanelProps) {
  return (
    <aside
      className="flex w-full shrink-0 flex-col gap-5 overflow-y-auto border-[var(--as-line)] bg-white p-4 lg:w-[22rem] lg:border-l"
      data-testid="aiyoquiz-content-panel"
    >
      <p className="text-sm font-semibold text-[var(--as-ink)]">
        {question.kind === "word_cloud" ? copy.kindWord : "Pick Answer"}
      </p>
      <label className="block space-y-2">
        <span className="flex items-center justify-between text-xs font-semibold text-[var(--as-muted)]">
          {copy.prompt}
          <span>{question.prompt.length}/500</span>
        </span>
        <textarea
          className="min-h-24 w-full resize-y rounded-lg border border-[var(--as-line)] px-3 py-2 text-sm outline-none focus:border-[var(--as-pink)]"
          maxLength={500}
          placeholder="Type your question here…"
          value={question.prompt}
          onChange={(event) => onChange({ prompt: event.target.value })}
        />
      </label>
      {question.kind === "mcq" ? (
        <McqFields question={question} onChange={onChange} />
      ) : (
        <TimeField question={question} onChange={onChange} />
      )}
    </aside>
  );
}

function McqFields({
  question,
  onChange,
}: {
  question: DraftQuestion;
  onChange: (patch: Partial<DraftQuestion>) => void;
}) {
  const setOption = (index: number, value: string) => {
    const options = [...question.options];
    options[index] = value;
    onChange({ options });
  };

  const removeOption = (index: number) => {
    if (question.options.length <= 2) return;
    const options = question.options.filter((_, item) => item !== index);
    const correctIndex =
      question.correctIndex === index
        ? 0
        : question.correctIndex > index
          ? question.correctIndex - 1
          : question.correctIndex;
    onChange({ options, correctIndex });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[var(--as-muted)]">Options</p>
        <ul className="space-y-2">
          {question.options.map((option, index) => (
            <li key={index} className="flex items-center gap-2">
              <button
                type="button"
                className={`flex size-8 shrink-0 items-center justify-center rounded-full border ${
                  question.correctIndex === index
                    ? "border-[var(--as-green)] bg-[var(--as-green)] text-white"
                    : "border-[var(--as-line)] text-transparent"
                }`}
                aria-label={`Mark option ${index + 1} correct`}
                aria-pressed={question.correctIndex === index}
                onClick={() => onChange({ correctIndex: index })}
              >
                <Check className="size-4" aria-hidden />
              </button>
              <input
                className="min-h-10 min-w-0 flex-1 rounded-lg border border-[var(--as-line)] px-3 text-sm"
                value={option}
                placeholder={`Option ${index + 1}`}
                onChange={(event) => setOption(index, event.target.value)}
              />
              <button
                type="button"
                className="flex size-8 items-center justify-center text-[var(--as-muted)] disabled:opacity-30"
                disabled={question.options.length <= 2}
                aria-label={`Delete option ${index + 1}`}
                onClick={() => removeOption(index)}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        {question.options.length < 4 ? (
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[var(--as-pink)]"
            onClick={() => onChange({ options: [...question.options, ""] })}
          >
            <Plus className="size-4" aria-hidden />
            Add
          </button>
        ) : null}
      </div>
      <div className="space-y-3 border-t border-[var(--as-line)] pt-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Points</span>
          <NumberField
            label="Max"
            value={question.maxPoints}
            min={1}
            max={1000}
            onChange={(maxPoints) =>
              onChange({
                maxPoints,
                minPoints: Math.min(question.minPoints, maxPoints),
              })
            }
          />
          <NumberField
            label="Min"
            value={question.minPoints}
            min={0}
            max={question.maxPoints}
            onChange={(minPoints) => onChange({ minPoints })}
          />
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={question.fasterAnswers}
          className="flex w-full items-center justify-between gap-3 text-left text-sm"
          onClick={() => onChange({ fasterAnswers: !question.fasterAnswers })}
        >
          Faster answers get more points
          <span
            className={`relative h-6 w-11 rounded-full ${
              question.fasterAnswers
                ? "bg-[var(--as-pink)]"
                : "bg-[var(--as-line)]"
            }`}
          >
            <span
              className={`absolute top-0.5 size-5 rounded-full bg-white ${
                question.fasterAnswers ? "left-5" : "left-0.5"
              }`}
            />
          </span>
        </button>
        <TimeField question={question} onChange={onChange} />
      </div>
    </div>
  );
}

function TimeField({
  question,
  onChange,
}: {
  question: DraftQuestion;
  onChange: (patch: Partial<DraftQuestion>) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm font-semibold">
      Time limit
      <span className="inline-flex items-center gap-2 font-normal text-[var(--as-muted)]">
        <input
          type="number"
          min={5}
          max={180}
          className="h-10 w-16 rounded-lg border border-[var(--as-line)] px-2 text-center text-[var(--as-ink)]"
          value={question.timeLimitSeconds}
          onChange={(event) =>
            onChange({
              timeLimitSeconds: clamp(Number(event.target.value), 5, 180),
            })
          }
        />
        seconds
      </span>
    </label>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-[var(--as-muted)]">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        className="h-10 w-16 rounded-lg border border-[var(--as-line)] px-2 text-center text-[var(--as-ink)]"
        value={value}
        onChange={(event) =>
          onChange(clamp(Number(event.target.value), min, max))
        }
      />
    </label>
  );
}

function clamp(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}
