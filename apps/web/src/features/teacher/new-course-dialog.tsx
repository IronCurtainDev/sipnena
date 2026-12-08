import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { CourseVisibility } from "@/data/courses";
import { X } from "lucide-react";
import {
  formatGrade,
  formatMedium,
  formatSubject,
  TERM_NAME_MAP,
} from "@/lib/i18n-common";
import { createCourse } from "./api-courses";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";
import type { TeacherCourseCopy } from "./course-strings";
import { NewCourseDetailsFields } from "./new-course-details-fields";
import { TEACHER_COPY } from "./strings";

interface NewCourseDialogProps {
  copy: TeacherCourseCopy;
  open: boolean;
  onClose: () => void;
  onCreated: (courseId: string) => void;
}

type Grade = 6 | 7 | 8 | 9 | 10 | 11;
type Medium = "si" | "ta" | "en";

const SUBJECTS = ["Science", "Mathematics", "ICT", "History"] as const;
const GRADES: Grade[] = [6, 7, 8, 9, 10, 11];
const MEDIUMS: Medium[] = ["si", "ta", "en"];

export function NewCourseDialog({
  copy,
  open,
  onClose,
  onCreated,
}: NewCourseDialogProps) {
  const extra = BUILDER_EXTRA_COPY;
  const shared = TEACHER_COPY;
  const [step, setStep] = useState<0 | 1>(0);
  const [grade, setGrade] = useState<Grade>(8);
  const [subject, setSubject] = useState("Science");
  const [medium, setMedium] = useState<Medium>("en");
  const [term, setTerm] = useState<1 | 2 | 3>(2);
  const [visibility, setVisibility] = useState<CourseVisibility>("public");
  const [titleText, setTitleText] = useState("");
  const [descText, setDescText] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState<string | undefined>();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: createCourse,
    onSuccess: (course) => {
      setStep(0);
      setTitleText("");
      setDescText("");
      setCoverImageUrl(undefined);
      setErrorMsg(null);
      onCreated(course.id);
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  if (!open) return null;

  const handleSubmit = () => {
    const cleanTitle =
      titleText.trim() ||
      `${formatGrade("en", grade)} ${formatSubject("en", subject)}`;
    setErrorMsg(null);
    createMutation.mutate({
      grade,
      subject,
      medium,
      term,
      title: cleanTitle,
      description: descText.trim(),
      isFree: true,
      priceLkr: null,
      visibility,
      audience: "student",
      coverImageUrl: coverImageUrl ?? null,
      initialUnitTitles: [],
    });
  };

  const termKey = term === 1 ? "Term 1" : term === 3 ? "Term 3" : "Term 2";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-course-dialog-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-4 backdrop-blur-xs sm:items-center"
    >
      <div className="w-full max-w-lg space-y-5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--nl-primary)]">
              {step + 1} / 2 · {extra.newCourseSteps[step]}
            </p>
            <h2
              id="new-course-dialog-title"
              className="mt-1 text-xl font-bold text-[var(--nl-text-main)]"
            >
              {copy.newCourseBtn}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={extra.stepBack}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--nl-border)] text-[var(--nl-text-secondary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === 0 ? (
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-sm font-bold">
              <span>{shared.gradeField}</span>
              <select
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value) as Grade)}
                className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-base"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {formatGrade("en", g)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm font-bold">
              <span>{shared.subjectField}</span>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-base"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {formatSubject("en", s)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm font-bold">
              <span>{copy.mediumField}</span>
              <select
                value={medium}
                onChange={(e) => setMedium(e.target.value as Medium)}
                className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-base"
              >
                {MEDIUMS.map((m) => (
                  <option key={m} value={m}>
                    {formatMedium("en", m)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm font-bold">
              <span>{TERM_NAME_MAP[termKey]}</span>
              <select
                value={term}
                onChange={(e) => setTerm(Number(e.target.value) as 1 | 2 | 3)}
                className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-base"
              >
                <option value={1}>{TERM_NAME_MAP["Term 1"]}</option>
                <option value={2}>{TERM_NAME_MAP["Term 2"]}</option>
                <option value={3}>{TERM_NAME_MAP["Term 3"]}</option>
              </select>
            </label>
            <label className="space-y-1 text-sm font-bold">
              <span>Who can see it?</span>
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as CourseVisibility)
                }
                className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-base"
              >
                <option value="public">Public (anyone)</option>
                <option value="assigned">Assigned students only</option>
              </select>
            </label>
          </div>
        ) : (
          <NewCourseDetailsFields
            copy={copy}
            grade={grade}
            subject={subject}
            titleText={titleText}
            descText={descText}
            coverImageUrl={coverImageUrl}
            onTitleChange={setTitleText}
            onDescChange={setDescText}
            onCoverChange={setCoverImageUrl}
          />
        )}

        {errorMsg ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {errorMsg}
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={step === 0 ? onClose : () => setStep(0)}
            className="min-h-12 rounded-xl border border-[var(--nl-border)] px-4 text-sm font-bold text-[var(--nl-text-main)]"
          >
            {step === 0 ? "Cancel" : extra.stepBack}
          </button>
          {step === 0 ? (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-12 rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-white"
            >
              {extra.stepNext}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={createMutation.isPending}
              data-testid="confirm-create-course"
              className="min-h-12 rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-white disabled:opacity-50"
            >
              {createMutation.isPending
                ? "Creating…"
                : extra.createCourseSubmit}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
