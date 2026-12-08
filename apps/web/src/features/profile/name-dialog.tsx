import { useState } from "react";
import { UserRound, X } from "lucide-react";
import type { ProfileStrings } from "./strings.types";

interface NameDialogProps {
  isOpen: boolean;
  onClose: () => void;
  currentName: string;
  onSave: (name: string) => void;
  strings: ProfileStrings;
  saving?: boolean;
}

export function NameDialog(props: NameDialogProps) {
  if (!props.isOpen) return null;
  return <NameDialogOpen key={props.currentName} {...props} />;
}

function NameDialogOpen({
  onClose,
  currentName,
  onSave,
  strings,
  saving = false,
}: NameDialogProps) {
  const [value, setValue] = useState(currentName);
  const trimmed = value.trim();
  const canSave = trimmed.length >= 1 && trimmed.length <= 120 && !saving;

  return (
    <div className="nenaloka-onboarding fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-labelledby="set-name-heading"
        className="relative flex w-full max-w-md flex-col rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-2xl"
      >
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
            <UserRound className="h-6 w-6" />
          </div>
          <div>
            <h3
              id="set-name-heading"
              className="text-lg font-bold text-[var(--nl-text-main)]"
            >
              {strings.settingNameTitle}
            </h3>
            <p className="text-xs text-[var(--nl-text-muted)]">
              {strings.settingNameHint}
            </p>
          </div>
        </div>

        <label className="mt-5 block space-y-1.5">
          <span className="text-xs font-bold text-[var(--nl-text-main)]">
            {strings.settingNameFieldLabel}
          </span>
          <input
            type="text"
            value={value}
            maxLength={120}
            autoFocus
            data-testid="profile-name-input"
            onChange={(e) => setValue(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 text-sm text-[var(--nl-text-main)] outline-none focus:border-[var(--nl-primary)] focus:shadow-[0_0_0_3px_rgb(1_71_46_/0.12)]"
          />
        </label>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex-1 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] py-3 text-sm font-semibold text-[var(--nl-text-main)] hover:bg-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSave}
            data-testid="profile-name-save"
            onClick={() => onSave(trimmed)}
            className="flex-1 rounded-2xl bg-[var(--nl-primary)] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--nl-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {strings.settingNameSaveBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
