import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, CopyPlus, Plus, Trash2 } from "lucide-react";
import {
  blankQuestion,
  duplicateDraftQuestion,
  isQuestionIncomplete,
  moveArrayItem,
  previewPrompt,
  samePick,
  type DraftQuestion,
  type SlidePick,
} from "./draft-question";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";

type BuilderRailProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  questions: DraftQuestion[];
  selected: SlidePick;
  onSelect: (pick: SlidePick) => void;
  onChange: (questions: DraftQuestion[]) => void;
};

export function AiyoBuilderRail({
  copy,
  studio,
  questions,
  selected,
  onSelect,
  onChange,
}: BuilderRailProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPickerOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [pickerOpen]);

  const add = (kind: DraftQuestion["kind"]) => {
    onChange([...questions, blankQuestion(kind)]);
    onSelect({ kind: "question", index: questions.length });
    setPickerOpen(false);
  };

  const activeIndex = selected.kind === "question" ? selected.index : null;

  const move = (delta: -1 | 1) => {
    if (activeIndex === null) return;
    const target = activeIndex + delta;
    if (target < 0 || target >= questions.length) return;
    onChange(moveArrayItem(questions, activeIndex, target));
    onSelect({ kind: "question", index: target });
  };

  const duplicate = () => {
    if (activeIndex === null || questions.length >= 40) return;
    const source = questions[activeIndex];
    if (!source) return;
    const next = [...questions];
    next.splice(activeIndex + 1, 0, duplicateDraftQuestion(source));
    onChange(next);
    onSelect({ kind: "question", index: activeIndex + 1 });
  };

  const remove = () => {
    if (activeIndex === null || questions.length <= 1) return;
    const next = questions.filter((_, index) => index !== activeIndex);
    onChange(next);
    onSelect({
      kind: "question",
      index: Math.min(activeIndex, next.length - 1),
    });
  };

  const thumbs = questions.flatMap((question, index) => {
    const questionThumb = {
      key: `q-${index}`,
      pick: { kind: "question" as const, index },
      title: previewPrompt(question),
      label: question.kind === "word_cloud" ? copy.kindWord : copy.kindMcq,
      incomplete: isQuestionIncomplete(question),
    };
    if (question.kind !== "mcq") return [questionThumb];
    return [
      questionThumb,
      {
        key: `b-${index}`,
        pick: { kind: "board" as const, after: index },
        title: copy.leaderboard,
        label: copy.leaderboard,
        incomplete: false,
      },
    ];
  });

  return (
    <aside
      className="flex w-full shrink-0 flex-col border-[var(--as-line)] bg-white lg:w-60 lg:border-r"
      data-testid="aiyoquiz-builder-rail"
    >
      <div
        ref={menuRef}
        className="relative border-b border-[var(--as-line)] p-3"
      >
        <button
          type="button"
          data-testid="aiyoquiz-new-slide"
          disabled={questions.length >= 40}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--as-pink)]/40 bg-[var(--as-pink-soft)]/25 text-sm font-bold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-pink-soft)]/45 disabled:opacity-50"
          aria-expanded={pickerOpen}
          onClick={() => setPickerOpen((open) => !open)}
        >
          <Plus className="size-4 text-[var(--as-pink)]" aria-hidden />
          New slide
        </button>
        {pickerOpen ? (
          <div
            className="absolute left-3 right-3 top-full z-20 mt-1.5 rounded-xl border border-[var(--as-line)] bg-white p-1.5 shadow-lg"
            role="menu"
          >
            <button
              type="button"
              role="menuitem"
              className="min-h-11 w-full rounded-lg px-3 text-left text-sm font-semibold hover:bg-[var(--as-track)]"
              onClick={() => add("mcq")}
            >
              {copy.kindMcq}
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

      <ul className="flex gap-2.5 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
        {thumbs.map((thumb, order) => {
          const active = samePick(selected, thumb.pick);
          return (
            <li key={thumb.key} className="min-w-[10.5rem] shrink-0 lg:min-w-0">
              <button
                type="button"
                className={`w-full rounded-xl border bg-white p-2.5 text-left transition-colors ${
                  active
                    ? "border-[var(--as-pink)] bg-[var(--as-pink-soft)]/15 ring-1 ring-[var(--as-pink)]"
                    : "border-[var(--as-line)] hover:border-[var(--as-muted)]"
                }`}
                onClick={() => onSelect(thumb.pick)}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--as-muted)]">
                    {order + 1}
                  </span>
                  {thumb.incomplete ? (
                    <span
                      className="size-2 rounded-full bg-amber-500"
                      title="Incomplete slide"
                    />
                  ) : null}
                </div>
                <p className="mt-1 line-clamp-2 text-xs font-semibold leading-snug text-[var(--as-ink)]">
                  {thumb.title}
                </p>
                <p className="mt-1.5 text-xs text-[var(--as-muted)]">
                  {thumb.label}
                </p>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-between gap-1 border-t border-[var(--as-line)] p-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={activeIndex === null || activeIndex === 0}
            aria-label={studio.moveUp}
            title={studio.moveUp}
            onClick={() => move(-1)}
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-[var(--as-ink)] hover:bg-[var(--as-track)] disabled:opacity-35"
          >
            <ArrowUp className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            disabled={
              activeIndex === null || activeIndex >= questions.length - 1
            }
            aria-label={studio.moveDown}
            title={studio.moveDown}
            onClick={() => move(1)}
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-[var(--as-ink)] hover:bg-[var(--as-track)] disabled:opacity-35"
          >
            <ArrowDown className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            disabled={activeIndex === null || questions.length >= 40}
            aria-label={studio.duplicateSlide}
            title={studio.duplicateSlide}
            onClick={duplicate}
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-[var(--as-ink)] hover:bg-[var(--as-track)] disabled:opacity-35"
          >
            <CopyPlus className="size-4" aria-hidden />
          </button>
        </div>
        <button
          type="button"
          disabled={activeIndex === null || questions.length <= 1}
          aria-label={copy.deleteSlide}
          title={copy.deleteSlide}
          onClick={remove}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-red-700 hover:bg-red-50 disabled:opacity-35"
        >
          <Trash2 className="size-4" aria-hidden />
          <span className="hidden xl:inline">{copy.delete}</span>
        </button>
      </div>
    </aside>
  );
}
