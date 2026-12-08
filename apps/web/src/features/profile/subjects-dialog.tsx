import { useMemo, useState } from "react";
import { BookOpen, Check, X } from "lucide-react";
import {
  OL_BASKET_GROUPS,
  type OlBasketGroup,
} from "@/features/pick-subjects/ol-baskets";
import {
  DEFAULT_SELECTED_SUBJECTS,
  SUBJECTS_CONFIG,
} from "@/features/pick-subjects/config";
import type { ProfileStrings } from "./strings.types";

const SUBJECT_LABELS: Record<string, string> = {
  maths: "Mathematics",
  science: "Science",
  english: "English",
  firstLang: "First Language",
  history: "History",
  geography: "Geography",
  ict: "ICT",
};

const OL_CORE = ["maths", "science", "english", "firstLang", "history"] as const;

interface SubjectsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  grade: number;
  currentSubjects: string[];
  onSave: (subjects: string[]) => void;
  strings: ProfileStrings;
  saving?: boolean;
}

function basketsFromSubjects(subjects: string[]) {
  const set = new Set(subjects);
  const next = { basket1: "", basket2: "", basket3: "" };
  for (const group of OL_BASKET_GROUPS) {
    const match = group.options.find((option) => set.has(option.id));
    if (match) next[group.id] = match.id;
  }
  return next;
}

export function SubjectsDialog({
  isOpen,
  onClose,
  grade,
  currentSubjects,
  onSave,
  strings,
  saving = false,
}: SubjectsDialogProps) {
  const isOL = grade >= 10;
  const [selected, setSelected] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    const seed =
      currentSubjects.length > 0 ? currentSubjects : DEFAULT_SELECTED_SUBJECTS;
    for (const id of seed) init[id] = true;
    return init;
  });
  const [baskets, setBaskets] = useState(() =>
    basketsFromSubjects(currentSubjects),
  );

  const chosen = useMemo(() => {
    if (isOL) {
      return [
        ...OL_CORE,
        baskets.basket1,
        baskets.basket2,
        baskets.basket3,
      ].filter(Boolean);
    }
    return Object.keys(selected).filter((id) => selected[id]);
  }, [baskets, isOL, selected]);

  if (!isOpen) return null;

  const selectBasket = (group: OlBasketGroup, optionId: string) => {
    setBaskets((prev) => ({ ...prev, [group.id]: optionId }));
  };

  return (
    <div className="nenaloka-onboarding fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--nl-border)] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--nl-text-main)]">
                {strings.settingSubjectsTitle}
              </h3>
              <p className="text-xs text-[var(--nl-text-muted)]">
                {strings.settingSubjectsSub}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="rounded-full p-2 text-[var(--nl-text-muted)] hover:bg-[var(--nl-surface-muted)]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto p-5">
          {isOL ? (
            OL_BASKET_GROUPS.map((group) => (
              <div key={group.id} className="space-y-2">
                <p className="text-sm font-bold text-[var(--nl-text-main)]">
                  {group.title}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {group.options.map((option) => {
                    const active = baskets[group.id] === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => selectBasket(group, option.id)}
                        className={`flex items-center justify-between rounded-2xl border px-3 py-2.5 text-left text-sm ${
                          active
                            ? "border-[var(--nl-primary)] bg-[var(--nl-surface-selected)]"
                            : "border-[var(--nl-border)]"
                        }`}
                      >
                        <span className="font-semibold text-[var(--nl-text-main)]">
                          {option.label}
                        </span>
                        {active ? (
                          <Check className="h-4 w-4 text-[var(--nl-primary)]" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SUBJECTS_CONFIG.map((subject) => {
                const active = Boolean(selected[subject.id]);
                return (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() =>
                      setSelected((prev) => ({
                        ...prev,
                        [subject.id]: !prev[subject.id],
                      }))
                    }
                    className={`flex items-center justify-between rounded-2xl border px-3 py-2.5 text-left ${
                      active
                        ? "border-[var(--nl-primary)] bg-[var(--nl-surface-selected)]"
                        : "border-[var(--nl-border)]"
                    }`}
                  >
                    <span>
                      <span className="block text-sm font-bold text-[var(--nl-text-main)]">
                        {SUBJECT_LABELS[subject.id] ?? subject.id}
                      </span>
                      <span className="text-xs text-[var(--nl-text-muted)]">
                        {subject.scriptLine}
                      </span>
                    </span>
                    {active ? (
                      <Check className="h-4 w-4 text-[var(--nl-primary)]" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex gap-3 border-t border-[var(--nl-border)] p-5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] py-3 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={chosen.length === 0 || saving}
            onClick={() => onSave(chosen)}
            className="flex-1 rounded-2xl bg-[var(--nl-primary)] py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saving…" : strings.changeSubjectsBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

export function formatSubjectsSummary(subjects: string[]): string {
  if (subjects.length === 0) return "No subjects yet";
  const labels = subjects.map((id) => SUBJECT_LABELS[id] ?? id);
  if (labels.length <= 3) return labels.join(", ");
  return `${labels.slice(0, 3).join(", ")} +${labels.length - 3}`;
}
