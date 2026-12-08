import { useState } from "react";
import { Check, Globe, X } from "lucide-react";
import type { StudyMedium } from "@/lib/language-types";
import type { ProfileStrings } from "./strings.types";

const MEDIUM_OPTIONS: Array<{
  value: StudyMedium;
  label: string;
  sub: string;
}> = [
  { value: "si", label: "Sinhala Medium", sub: "සිංහල මාධ්‍යය" },
  { value: "ta", label: "Tamil Medium", sub: "தமிழ் மொழி மூலம்" },
  { value: "en", label: "English Medium", sub: "National / Bilingual" },
];

interface MediumDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentMedium: StudyMedium;
  onSelectMedium: (medium: StudyMedium) => void;
  strings: ProfileStrings;
}

export function MediumDialog({
  isOpen,
  onClose,
  currentMedium,
  onSelectMedium,
  strings,
}: MediumDialogProps) {
  const [selected, setSelected] = useState(currentMedium);

  if (!isOpen) return null;

  return (
    <div className="nenaloka-onboarding fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative flex w-full max-w-md flex-col rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-2xl">
        <button
          onClick={onClose}
          type="button"
          className="absolute right-4 top-4 rounded-full p-2 text-[var(--nl-text-muted)] hover:bg-[var(--nl-surface-muted)]"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]">
            <Globe className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[var(--nl-text-main)]">
              {strings.settingMediumTitle}
            </h3>
            <p className="text-xs text-[var(--nl-text-muted)]">
              {strings.settingMediumSub}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2" role="radiogroup">
          {MEDIUM_OPTIONS.map((option) => {
            const isMatch = selected === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isMatch}
                onClick={() => setSelected(option.value)}
                className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  isMatch
                    ? "border-[var(--nl-primary)] bg-[var(--nl-surface-selected)] shadow-xs"
                    : "border-[var(--nl-border)] hover:bg-[var(--nl-surface-muted)]"
                }`}
              >
                <div>
                  <span className="block text-sm font-bold text-[var(--nl-text-main)]">
                    {option.label}
                  </span>
                  <span className="text-xs text-[var(--nl-text-muted)]">
                    {option.sub}
                  </span>
                </div>
                {isMatch ? (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--nl-primary)] text-white">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] py-3 text-sm font-semibold text-[var(--nl-text-main)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectMedium(selected);
              onClose();
            }}
            className="flex-1 rounded-2xl bg-[var(--nl-primary)] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--nl-primary-hover)]"
          >
            {strings.changeMediumBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
