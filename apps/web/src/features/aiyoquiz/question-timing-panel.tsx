import { useState } from "react";
import { Check } from "lucide-react";
import type { DraftQuestion } from "./draft-question";
import type { AiyoStudioCopy } from "./studio-strings";

const TIME_PRESETS = [10, 20, 30, 45, 60, 90] as const;
const POINT_PRESETS = [50, 100, 200] as const;

type QuestionTimingPanelProps = {
  studio: AiyoStudioCopy;
  question: DraftQuestion;
  slideCount: number;
  onChange: (patch: Partial<DraftQuestion>) => void;
  onApplyTimingAll: () => void;
};

export function AiyoQuestionTimingPanel({
  studio,
  question,
  slideCount,
  onChange,
  onApplyTimingAll,
}: QuestionTimingPanelProps) {
  const [appliedHint, setAppliedHint] = useState(false);

  return (
    <div className="space-y-4 border-t border-[var(--as-line)] pt-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-wide text-[var(--as-ink)] uppercase">
            {studio.timeLimit}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--as-muted)]">
            <BlurSafeNumberInput
              ariaLabel={studio.timeLimit}
              value={question.timeLimitSeconds}
              min={5}
              max={180}
              onCommit={(timeLimitSeconds) => onChange({ timeLimitSeconds })}
            />
            {studio.seconds}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TIME_PRESETS.map((seconds) => (
            <button
              key={seconds}
              type="button"
              aria-pressed={question.timeLimitSeconds === seconds}
              onClick={() => onChange({ timeLimitSeconds: seconds })}
              className={`min-h-8 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                question.timeLimitSeconds === seconds
                  ? "border-[var(--as-pink)] bg-[var(--as-pink-soft)]/50 text-[var(--as-pink)]"
                  : "border-[var(--as-line)] bg-white text-[var(--as-muted)] hover:text-[var(--as-ink)]"
              }`}
            >
              {seconds}s
            </button>
          ))}
        </div>
      </div>

      {question.kind === "mcq" ? (
        <PointsSection
          studio={studio}
          question={question}
          onChange={onChange}
        />
      ) : null}

      {slideCount > 1 ? (
        <button
          type="button"
          onClick={() => {
            onApplyTimingAll();
            setAppliedHint(true);
            window.setTimeout(() => setAppliedHint(false), 1800);
          }}
          className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-[var(--as-stage)] px-3 text-xs font-bold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)]"
        >
          {appliedHint ? (
            <>
              <Check className="size-3.5 text-[var(--as-green)]" aria-hidden />
              {studio.appliedToAll}
            </>
          ) : (
            studio.applyToAll
          )}
        </button>
      ) : null}
    </div>
  );
}

function PointsSection({
  studio,
  question,
  onChange,
}: {
  studio: AiyoStudioCopy;
  question: DraftQuestion;
  onChange: (patch: Partial<DraftQuestion>) => void;
}) {
  return (
    <div className="space-y-3 border-t border-[var(--as-line)] pt-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-[var(--as-ink)] uppercase">
          {studio.scoring}
        </span>
        <div className="flex items-center gap-1.5">
          {POINT_PRESETS.map((pts) => (
            <button
              key={pts}
              type="button"
              aria-pressed={question.maxPoints === pts}
              onClick={() =>
                onChange({
                  maxPoints: pts,
                  minPoints: Math.min(question.minPoints, pts),
                })
              }
              className={`min-h-8 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                question.maxPoints === pts
                  ? "border-[var(--as-pink)] bg-[var(--as-pink-soft)]/50 text-[var(--as-pink)]"
                  : "border-[var(--as-line)] bg-white text-[var(--as-muted)] hover:text-[var(--as-ink)]"
              }`}
            >
              {pts}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={question.fasterAnswers}
        className="flex min-h-10 w-full items-center justify-between gap-3 rounded-xl bg-[var(--as-stage)] px-3 py-2 text-left text-xs font-semibold text-[var(--as-ink)]"
        onClick={() => onChange({ fasterAnswers: !question.fasterAnswers })}
      >
        <span>{studio.fasterAnswers}</span>
        <span
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            question.fasterAnswers
              ? "bg-[var(--as-pink)]"
              : "bg-[var(--as-line)]"
          }`}
        >
          <span
            className={`absolute top-0.5 size-5 rounded-full bg-white transition-transform ${
              question.fasterAnswers ? "translate-x-5" : "translate-x-0.5"
            }`}
          />
        </span>
      </button>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--as-muted)]">
          Max
          <BlurSafeNumberInput
            ariaLabel="Max points"
            value={question.maxPoints}
            min={1}
            max={1000}
            onCommit={(maxPoints) =>
              onChange({
                maxPoints,
                minPoints: Math.min(question.minPoints, maxPoints),
              })
            }
          />
        </label>
        {question.fasterAnswers ? (
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--as-muted)]">
            Min
            <BlurSafeNumberInput
              ariaLabel="Min points"
              value={question.minPoints}
              min={0}
              max={question.maxPoints}
              onCommit={(minPoints) => onChange({ minPoints })}
            />
          </label>
        ) : null}
      </div>
    </div>
  );
}

function BlurSafeNumberInput({
  ariaLabel,
  value,
  min,
  max,
  onCommit,
}: {
  ariaLabel: string;
  value: number;
  min: number;
  max: number;
  onCommit: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (raw: string) => {
    const parsed = Number(raw);
    const clamped = Number.isFinite(parsed)
      ? Math.min(max, Math.max(min, Math.round(parsed)))
      : min;
    setDraft(null);
    onCommit(clamped);
  };

  return (
    <input
      type="number"
      aria-label={ariaLabel}
      min={min}
      max={max}
      value={draft ?? String(value)}
      onFocus={() => setDraft(String(value))}
      onChange={(event) => {
        const next = event.target.value;
        setDraft(next);
        if (next === "") return;
        const parsed = Number(next);
        if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
          onCommit(Math.round(parsed));
        }
      }}
      onBlur={() => commit(draft ?? String(value))}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit(draft ?? String(value));
      }}
      className="h-9 w-16 rounded-lg border border-[var(--as-line)] bg-white px-2 text-center text-sm font-semibold text-[var(--as-ink)] outline-none focus:border-[var(--as-pink)]"
    />
  );
}
