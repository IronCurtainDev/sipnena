import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { DayPackRole } from "@repo/contracts";
import { FileUp, X } from "lucide-react";
import { importDayPack } from "./api-courses-ai-import";
import {
  buildDayPackDocuments,
  DAY_PACK_ROLE_LABELS,
} from "./day-pack-extract";

const ROLES: DayPackRole[] = ["notes", "handout", "homework", "marking_scheme"];

type CourseOption = { id: string; title: string };

type Props = {
  open: boolean;
  courses: CourseOption[];
  fixedCourseId?: string;
  onClose: () => void;
  onImported: (courseId: string, unitId: string) => void;
};

export function DayPackImportDialog({
  open,
  courses,
  fixedCourseId,
  onClose,
  onImported,
}: Props) {
  const [courseId, setCourseId] = useState(fixedCourseId ?? "");
  const [dayNumber, setDayNumber] = useState(1);
  const [files, setFiles] = useState<Partial<Record<DayPackRole, File | null>>>(
    {},
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedCourseId = fixedCourseId || courseId;
  const canSubmit = Boolean(selectedCourseId) && dayNumber >= 1;

  const fileSummary = useMemo(
    () => ROLES.filter((role) => Boolean(files[role])).length,
    [files],
  );

  const mutation = useMutation({
    mutationFn: async () => {
      const documents = await buildDayPackDocuments(files);
      return importDayPack(selectedCourseId, { dayNumber, documents });
    },
    onSuccess: (result) => {
      setFiles({});
      setErrorMsg(null);
      onImported(selectedCourseId, result.unitId);
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="day-pack-import-title"
      data-testid="day-pack-import-dialog"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-lg">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2
              id="day-pack-import-title"
              className="text-lg font-extrabold text-[var(--nl-primary)]"
            >
              Import day pack
            </h2>
            <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
              Upload DOCX notes, handout, homework, and marking scheme. AI
              drafts a Day unit for you to review before publishing.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-[var(--nl-olive)]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!fixedCourseId ? (
          <label className="mb-3 block text-sm font-bold">
            Course
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-3 text-sm"
              data-testid="day-pack-course-select"
            >
              <option value="">Select chapter course…</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <label className="mb-4 block text-sm font-bold">
          Day number
          <input
            type="number"
            min={1}
            max={40}
            value={dayNumber}
            onChange={(e) => setDayNumber(Number(e.target.value) || 1)}
            className="mt-1 min-h-11 w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-3 text-sm"
            data-testid="day-pack-day-number"
          />
        </label>

        <div className="space-y-3">
          {ROLES.map((role) => (
            <label
              key={role}
              className="flex cursor-pointer flex-col gap-1 rounded-xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-cream)] p-3 text-sm"
            >
              <span className="font-bold text-[var(--nl-text-main)]">
                {DAY_PACK_ROLE_LABELS[role]}
                {role === "notes" || role === "handout" ? " *" : ""}
              </span>
              <span className="text-xs text-[var(--nl-text-muted)]">
                {files[role]?.name ?? "Choose .docx file"}
              </span>
              <input
                type="file"
                accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="text-xs"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setFiles((prev) => ({ ...prev, [role]: file }));
                }}
                data-testid={`day-pack-file-${role}`}
              />
            </label>
          ))}
        </div>

        {errorMsg ? (
          <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {errorMsg}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[var(--nl-text-muted)]">
            {fileSummary} file{fileSummary === 1 ? "" : "s"} selected
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border border-[var(--nl-border)] px-4 text-sm font-bold"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSubmit || mutation.isPending}
              onClick={() => {
                setErrorMsg(null);
                mutation.mutate();
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-extrabold text-white disabled:opacity-50"
              data-testid="day-pack-submit"
            >
              <FileUp className="h-4 w-4" />
              {mutation.isPending ? "Drafting…" : "Draft with AI"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
