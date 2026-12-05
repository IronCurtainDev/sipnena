import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { readCoverImageFile } from "@/features/teacher/read-cover-image";
import type { AdminTeachersCopy } from "./teachers-strings";

interface TeacherAvatarFieldProps {
  copy: AdminTeachersCopy;
  name: string;
  initials: string;
  value?: string;
  onChange: (next: string | undefined) => void;
}

export function TeacherAvatarField({
  copy,
  name,
  initials,
  value,
  onChange,
}: TeacherAvatarFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await readCoverImageFile(file));
    } catch {
      setError(copy.photoError);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const displayInitials =
    initials.trim().toUpperCase() ||
    name.trim().slice(0, 2).toUpperCase() ||
    "T";

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-[var(--sn-text-main)]">
        {copy.photoLabel}
      </p>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)]/40 p-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--sn-border)] bg-[var(--sn-primary)] text-lg font-extrabold text-white">
          {value ? (
            <img
              src={value}
              alt={name || copy.photoLabel}
              data-testid="admin-teacher-avatar-preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <span aria-hidden="true">{displayInitials}</span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              data-testid="admin-teacher-photo-upload"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--sn-border)] bg-white px-4 text-sm font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-cream)]"
            >
              <ImagePlus className="h-4 w-4 text-[var(--sn-primary)]" />
              <span>
                {busy ? "…" : value ? copy.photoChangeBtn : copy.photoLabel}
              </span>
            </button>
            {value ? (
              <button
                type="button"
                onClick={() => onChange(undefined)}
                data-testid="admin-teacher-photo-remove"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 text-sm font-bold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                <span>{copy.photoRemoveBtn}</span>
              </button>
            ) : null}
          </div>
          <p className="text-xs text-[var(--sn-text-secondary)]">
            {copy.photoHint}
          </p>
          {error ? (
            <p className="text-xs font-semibold text-red-700" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        data-testid="admin-teacher-photo-input"
        className="sr-only"
        onChange={(e) => void onPick(e.target.files?.[0])}
      />
    </div>
  );
}
