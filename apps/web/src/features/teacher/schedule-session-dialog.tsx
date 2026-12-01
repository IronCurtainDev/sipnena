import { X } from "lucide-react";
import type { AppLanguage } from "@/lib/language";
import type { TeacherLiveSession } from "@/lib/prototype-state";
import type { TeacherScheduleCopy } from "./schedule-strings";
import {
  ScheduleSessionForm,
  type SessionFormValue,
} from "./schedule-session-form";

interface ScheduleSessionDialogProps {
  lang: AppLanguage;
  copy: TeacherScheduleCopy;
  initial: TeacherLiveSession | null;
  onSave: (value: SessionFormValue) => void;
  onClose: () => void;
}

export function ScheduleSessionDialog({
  lang,
  copy,
  initial,
  onSave,
  onClose,
}: ScheduleSessionDialogProps) {
  const title = initial ? copy.formEditHeading : copy.formCreateHeading;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-live-dialog-title"
      data-testid="teacher-live-session-dialog"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-1 shadow-lg sm:p-2"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
          <h2
            id="teacher-live-dialog-title"
            className="text-lg font-extrabold text-[var(--sn-text-main)]"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.cancelBtn}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--sn-border)] text-[var(--sn-text-main)] hover:bg-[var(--sn-cream)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-3 sm:p-4">
          <ScheduleSessionForm
            lang={lang}
            copy={copy}
            initial={initial}
            onSave={onSave}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
}
