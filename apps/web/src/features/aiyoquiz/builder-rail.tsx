import { Plus } from "lucide-react";
import { useState } from "react";
import {
  blankQuestion,
  previewPrompt,
  samePick,
  type DraftQuestion,
  type SlidePick,
} from "./draft-question";
import type { AiyoCopy } from "./strings";

type BuilderRailProps = {
  copy: AiyoCopy;
  questions: DraftQuestion[];
  selected: SlidePick;
  onSelect: (pick: SlidePick) => void;
  onChange: (questions: DraftQuestion[]) => void;
};

export function AiyoBuilderRail({
  copy,
  questions,
  selected,
  onSelect,
  onChange,
}: BuilderRailProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const add = (kind: DraftQuestion["kind"]) => {
    onChange([...questions, blankQuestion(kind)]);
    onSelect({ kind: "question", index: questions.length });
    setPickerOpen(false);
  };

  const remove = () => {
    if (selected.kind !== "question" || questions.length <= 1) return;
    const next = questions.filter((_, index) => index !== selected.index);
    onChange(next);
    onSelect({
      kind: "question",
      index: Math.min(selected.index, next.length - 1),
    });
  };

  const thumbs = questions.flatMap((question, index) => {
    const questionThumb = {
      key: `q-${index}`,
      pick: { kind: "question" as const, index },
      title: previewPrompt(question),
      label:
        question.kind === "word_cloud" ? "Word cloud" : "Quiz: Pick Answer",
    };
    if (question.kind !== "mcq") return [questionThumb];
    return [
      questionThumb,
      {
        key: `b-${index}`,
        pick: { kind: "board" as const, after: index },
        title: "Leaderboard",
        label: "Leaderboard",
      },
    ];
  });

  return (
    <aside
      className="flex w-full shrink-0 flex-col border-[var(--as-line)] bg-white lg:w-56 lg:border-r"
      data-testid="aiyoquiz-builder-rail"
    >
      <div className="relative border-b border-[var(--as-line)] p-3">
        <button
          type="button"
          data-testid="aiyoquiz-new-slide"
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-[var(--as-ink)] hover:bg-[var(--as-track)]"
          aria-expanded={pickerOpen}
          onClick={() => setPickerOpen((open) => !open)}
        >
          <Plus className="size-4" aria-hidden />
          New slide
        </button>
        {pickerOpen ? (
          <div
            className="absolute left-3 right-3 top-full z-20 mt-1 rounded-xl border border-[var(--as-line)] bg-white p-1 shadow-lg"
            role="menu"
          >
            <button
              type="button"
              role="menuitem"
              className="min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold hover:bg-[var(--as-track)]"
              onClick={() => add("mcq")}
            >
              Quiz: Pick Answer
            </button>
            <button
              type="button"
              role="menuitem"
              className="min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold hover:bg-[var(--as-track)]"
              onClick={() => add("word_cloud")}
            >
              {copy.kindWord}
            </button>
          </div>
        ) : null}
      </div>
      <ul className="flex gap-2 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
        {thumbs.map((thumb, order) => {
          const active = samePick(selected, thumb.pick);
          return (
            <li key={thumb.key} className="min-w-[9.5rem] shrink-0 lg:min-w-0">
              <button
                type="button"
                className={`w-full rounded-lg border bg-white p-2 text-left ${
                  active
                    ? "border-[var(--as-pink)] ring-1 ring-[var(--as-pink)]"
                    : "border-[var(--as-line)]"
                }`}
                onClick={() => onSelect(thumb.pick)}
              >
                <span className="text-[10px] font-bold text-[var(--as-muted)]">
                  {order + 1}
                </span>
                <p className="mt-1 line-clamp-2 text-xs font-semibold text-[var(--as-ink)]">
                  {thumb.title}
                </p>
                <p className="mt-2 text-[10px] text-[var(--as-muted)]">
                  {thumb.label}
                </p>
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        disabled={selected.kind !== "question" || questions.length <= 1}
        className="min-h-10 px-3 text-left text-sm font-semibold text-red-600 disabled:opacity-40"
        onClick={remove}
      >
        {copy.deleteSlide}
      </button>
    </aside>
  );
}
