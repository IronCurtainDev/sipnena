import React, { useState } from "react";
import { GraduationCap, Check, X } from "lucide-react";
import { GRADE_OPTIONS } from "./mock-data";
import type { ProfileStrings } from "./strings.types";

interface GradeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentGrade: string;
  onSelectGrade: (grade: string) => void;
  strings: ProfileStrings;
}

export function GradeDialog({
  isOpen,
  onClose,
  currentGrade,
  onSelectGrade,
  strings,
}: GradeDialogProps) {
  const [selected, setSelected] = useState(currentGrade);

  if (!isOpen) return null;

  const handleSave = () => {
    onSelectGrade(selected);
    onClose();
  };

  return (
    <div className="nenaloka-onboarding fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex w-full max-w-md flex-col rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-2xl">
        <button
          onClick={onClose}
          type="button"
          className="absolute right-4 top-4 rounded-full p-2 text-[var(--nl-text-muted)] hover:bg-[var(--nl-surface-muted)] hover:text-[var(--nl-text-main)]"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--nl-text-main)]">
              {strings.settingGradeTitle}
            </h3>
            <p className="text-xs text-[var(--nl-text-muted)]">
              Sri Lankan National Curriculum &amp; Beyond (All Levels)
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          {GRADE_OPTIONS.map((g) => {
            const isMatch = selected === g.value;
            return (
              <button
                key={g.value}
                type="button"
                onClick={() => setSelected(g.value)}
                className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  isMatch
                    ? "border-[var(--nl-primary)] bg-[var(--nl-surface-selected)] shadow-xs"
                    : "border-[var(--nl-border)] hover:bg-[var(--nl-surface-muted)]"
                }`}
              >
                <div>
                  <span className="block text-sm font-bold text-[var(--nl-text-main)]">
                    {g.label}
                  </span>
                  <span className="text-xs text-[var(--nl-text-muted)]">
                    {g.sub}
                  </span>
                </div>
                {isMatch && (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--nl-primary)] text-white">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] py-3 text-sm font-semibold text-[var(--nl-text-main)] hover:bg-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 rounded-2xl bg-[var(--nl-primary)] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--nl-primary-hover)]"
          >
            {strings.changeGradeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
