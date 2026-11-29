import { useRef } from "react";
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from "lucide-react";
import {
  moveArrayItem,
  OPTION_LETTERS,
  type DraftQuestion,
} from "./draft-question";
import type { AiyoStudioCopy } from "./studio-strings";

type OptionEditorListProps = {
  studio: AiyoStudioCopy;
  options: string[];
  correctIndex: number;
  onChange: (patch: Partial<DraftQuestion>) => void;
};

export function AiyoOptionEditorList({
  studio,
  options,
  correctIndex,
  onChange,
}: OptionEditorListProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const allBlank = options.every((opt) => !opt.trim());

  const counts = new Map<string, number>();
  for (const raw of options) {
    const key = raw.trim().toLowerCase();
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const hasDuplicates = Array.from(counts.values()).some((count) => count > 1);

  const setOption = (index: number, value: string) => {
    const next = [...options];
    next[index] = value;
    onChange({ options: next });
  };

  const addOption = (focusNew = false) => {
    if (options.length >= 4) return;
    const nextIndex = options.length;
    onChange({ options: [...options, ""] });
    if (focusNew) {
      window.requestAnimationFrame(() => inputRefs.current[nextIndex]?.focus());
    }
  };

  const moveOption = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= options.length) return;
    const nextOptions = moveArrayItem(options, index, target);
    let nextCorrect = correctIndex;
    if (correctIndex === index) nextCorrect = target;
    else if (correctIndex === target) nextCorrect = index;
    onChange({ options: nextOptions, correctIndex: nextCorrect });
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) return;
    const next = options.filter((_, item) => item !== index);
    const nextCorrect =
      correctIndex === index
        ? 0
        : correctIndex > index
          ? correctIndex - 1
          : correctIndex;
    onChange({ options: next, correctIndex: nextCorrect });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold tracking-wide text-[var(--as-ink)] uppercase">
            {studio.optionsHeading}
          </p>
          <p className="text-xs text-[var(--as-muted)]">
            {studio.optionsHelper}
          </p>
        </div>
        {allBlank ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onChange({ options: ["True", "False"], correctIndex: 0 })
              }
              className="min-h-8 rounded-lg border border-[var(--as-line)] bg-[var(--as-stage)] px-2.5 text-xs font-semibold text-[var(--as-ink)] hover:bg-[var(--as-track)]"
            >
              {studio.trueFalsePreset}
            </button>
            {options.length < 4 ? (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    options: [
                      ...options,
                      ...Array.from({ length: 4 - options.length }, () => ""),
                    ],
                  })
                }
                className="min-h-8 rounded-lg border border-[var(--as-line)] bg-[var(--as-stage)] px-2.5 text-xs font-semibold text-[var(--as-ink)] hover:bg-[var(--as-track)]"
              >
                {studio.fourOptionsPreset}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <ul className="space-y-2.5">
        {options.map((option, index) => {
          const isCorrect = correctIndex === index;
          const letter = OPTION_LETTERS[index] ?? String(index + 1);
          const trimmedKey = option.trim().toLowerCase();
          const isDuplicate =
            trimmedKey.length > 0 && (counts.get(trimmedKey) ?? 0) > 1;

          return (
            <li
              key={index}
              className={`rounded-xl border p-2.5 transition-colors ${
                isCorrect
                  ? "border-[var(--as-green)] bg-emerald-50/50"
                  : isDuplicate
                    ? "border-amber-400 bg-amber-50/40"
                    : "border-[var(--as-line)] bg-white"
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex size-7 items-center justify-center rounded-lg text-xs font-extrabold ${
                      isCorrect
                        ? "bg-[var(--as-green)] text-white"
                        : "bg-[var(--as-track)] text-[var(--as-ink)]"
                    }`}
                  >
                    {letter}
                  </span>
                  <button
                    type="button"
                    aria-label={`Mark option ${letter} correct`}
                    aria-pressed={isCorrect}
                    data-testid={`aiyoquiz-mark-correct-${index}`}
                    onClick={() => onChange({ correctIndex: index })}
                    className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 text-xs font-bold transition-colors ${
                      isCorrect
                        ? "bg-[var(--as-green)] text-white"
                        : "border border-[var(--as-line)] bg-white text-[var(--as-muted)] hover:border-[var(--as-green)] hover:text-[var(--as-green)]"
                    }`}
                  >
                    <Check className="size-3.5" aria-hidden />
                    {isCorrect ? studio.correctBadge : studio.markCorrect}
                  </button>
                </div>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    aria-label={`Move option ${letter} up`}
                    title={studio.moveUp}
                    onClick={() => moveOption(index, -1)}
                    className="flex size-8 items-center justify-center rounded-lg text-[var(--as-muted)] hover:bg-[var(--as-track)] hover:text-[var(--as-ink)] disabled:opacity-30"
                  >
                    <ArrowUp className="size-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    disabled={index === options.length - 1}
                    aria-label={`Move option ${letter} down`}
                    title={studio.moveDown}
                    onClick={() => moveOption(index, 1)}
                    className="flex size-8 items-center justify-center rounded-lg text-[var(--as-muted)] hover:bg-[var(--as-track)] hover:text-[var(--as-ink)] disabled:opacity-30"
                  >
                    <ArrowDown className="size-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    disabled={options.length <= 2}
                    aria-label={`Delete option ${letter}`}
                    onClick={() => removeOption(index)}
                    className="flex size-8 items-center justify-center rounded-lg text-[var(--as-muted)] hover:bg-red-50 hover:text-red-700 disabled:opacity-30"
                  >
                    <Trash2 className="size-3.5" aria-hidden />
                  </button>
                </div>
              </div>

              <input
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                maxLength={200}
                value={option}
                placeholder={`Type option ${letter}…`}
                aria-label={`Option ${letter}`}
                data-testid={`aiyoquiz-option-input-${index}`}
                onChange={(event) => setOption(index, event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  if (index < options.length - 1) {
                    inputRefs.current[index + 1]?.focus();
                  } else if (options.length < 4) {
                    addOption(true);
                  }
                }}
                className="min-h-10 w-full rounded-lg border border-[var(--as-line)] bg-white px-3 text-sm font-medium text-[var(--as-ink)] outline-none focus:border-[var(--as-pink)]"
              />
            </li>
          );
        })}
      </ul>

      {hasDuplicates ? (
        <p className="text-xs font-medium text-amber-800">
          {studio.duplicateOptionHint}
        </p>
      ) : null}

      {options.length < 4 ? (
        <button
          type="button"
          data-testid="aiyoquiz-add-option"
          onClick={() => addOption(true)}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--as-pink)]/50 bg-[var(--as-pink-soft)]/20 text-sm font-bold text-[var(--as-pink)] transition-colors hover:bg-[var(--as-pink-soft)]/40"
        >
          <Plus className="size-4" aria-hidden />
          {studio.addOption}
        </button>
      ) : null}
    </div>
  );
}
