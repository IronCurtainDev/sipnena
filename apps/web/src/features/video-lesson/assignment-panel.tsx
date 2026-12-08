import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, FileText, ImagePlus, Send } from "lucide-react";
import { uploadFile } from "@/features/files/mutations";
import {
  useStudentSubmissions,
  useSubmitAssignmentMutation,
} from "@/features/student/use-student-courses";
import type { LessonFileItem } from "./course-lesson-model";
import { LessonMaterialsList } from "./lesson-material-card";
import { PdfPreviewModal } from "./pdf-preview-modal";

interface AssignmentLessonPanelProps {
  lessonId: string;
  courseId: string;
  title: string;
  instructions: string;
  dueAt?: string;
  maxScore: number;
  submissionMode?: "both" | "text_only" | "image_only";
  attachmentName?: string;
  attachmentUrl?: string;
  onToast: (msg: string) => void;
}

const COPY = {
  kicker: "Lesson Assignment",
  dueLabel: "Due",
  maxScoreLabel: "Marks",
  answerLabel: "Your written answer or explanation",
  answerPlaceholder: "Write your steps, observations, or key points here...",
  attachPhoto: "Attach notebook photo (optional)",
  submitBtn: "Submit assignment",
  updateBtn: "Update submission",
  editAgainBtn: "Edit answer",
  submittedBanner: "Submitted to your teacher",
  gradedLabel: "Teacher Score",
  teacherNoteLabel: "Teacher comment",
  submitting: "Submitting…",
};

export function AssignmentLessonPanel({
  lessonId,
  courseId,
  title,
  instructions,
  dueAt,
  maxScore,
  submissionMode = "both",
  attachmentName,
  attachmentUrl,
  onToast,
}: AssignmentLessonPanelProps) {
  const t = COPY;
  const { data: submissionsRes } = useStudentSubmissions(courseId);
  const submitMutation = useSubmitAssignmentMutation();
  const latestSubmission = (submissionsRes?.data ?? []).find(
    (row) => row.lessonId === lessonId,
  );
  const isGraded = Boolean(latestSubmission?.gradedAt);
  const [editing, setEditing] = useState(!latestSubmission);
  const [textAnswer, setTextAnswer] = useState(latestSubmission?.text ?? "");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | undefined>();
  const [prevSubmissionId, setPrevSubmissionId] = useState(
    latestSubmission?.id,
  );
  const [preview, setPreview] = useState<LessonFileItem | null>(null);
  const attachmentItem: LessonFileItem | null = attachmentUrl
    ? {
        id: "assignment-attachment",
        title: attachmentName ?? "Assignment sheet",
        meta: "PDF",
        url: attachmentUrl,
        fileName: attachmentName,
      }
    : null;

  if (latestSubmission?.id !== prevSubmissionId) {
    setPrevSubmissionId(latestSubmission?.id);
    setTextAnswer(latestSubmission?.text ?? "");
    setEditing(!latestSubmission);
  }

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!textAnswer.trim() && !photoFile) return;
    try {
      let fileId: string | undefined;
      let photoLabel: string | undefined;
      if (photoFile) {
        const uploaded = await uploadFile(photoFile);
        fileId = uploaded.id;
        photoLabel = photoFile.name.slice(0, 120);
      }
      await submitMutation.mutateAsync({
        courseId,
        lessonId,
        text: textAnswer.trim(),
        maxScore,
        fileId,
        photoLabel,
      });
      setEditing(false);
      setPhotoFile(null);
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
        setPhotoPreview(undefined);
      }
      onToast(t.submittedBanner);
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Could not submit");
    }
  };

  const pending = submitMutation.isPending;
  const hasPhoto = Boolean(photoFile || latestSubmission?.fileId);

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--nl-olive)] px-3 py-1 text-xs font-bold text-[var(--nl-primary)]">
          <FileText className="h-4 w-4" aria-hidden="true" />
          {t.kicker}
        </span>
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-[var(--nl-text-muted)]">
          <span>
            {t.maxScoreLabel}: {maxScore}
          </span>
          {dueAt ? (
            <span>
              {t.dueLabel}: {dueAt.slice(0, 10)}
            </span>
          ) : null}
        </div>
      </div>

      <h2 className="text-xl font-bold text-[var(--nl-text-main)]">{title}</h2>
      <p className="w-full whitespace-pre-wrap text-base leading-relaxed text-[var(--nl-text-secondary)]">
        {instructions}
      </p>

      {attachmentItem ? (
        <div className="space-y-2">
          <h3 className="text-sm font-extrabold tracking-wide text-[var(--nl-primary)] uppercase">
            Materials
          </h3>
          <LessonMaterialsList
            items={[attachmentItem]}
            onPreview={setPreview}
            onToast={onToast}
          />
        </div>
      ) : null}

      {isGraded ? (
        <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <p className="font-bold">
            {t.gradedLabel}: {latestSubmission?.score ?? 0} / {maxScore}
          </p>
          {latestSubmission?.teacherComment ? (
            <p>
              <span className="font-semibold">{t.teacherNoteLabel}: </span>
              {latestSubmission.teacherComment}
            </p>
          ) : null}
        </div>
      ) : latestSubmission && !editing ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t.submittedBanner}</span>
          </span>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-10 rounded-xl border border-emerald-300 bg-white px-3 text-xs font-bold text-emerald-950"
          >
            {t.editAgainBtn}
          </button>
        </div>
      ) : null}

      {!isGraded && editing ? (
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3 pt-1">
          {submissionMode !== "image_only" ? (
            <label className="block space-y-1.5">
              <span className="text-sm font-bold text-[var(--nl-text-main)]">
                {t.answerLabel}
              </span>
              <textarea
                rows={4}
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                placeholder={t.answerPlaceholder}
                className="w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] p-3 text-base text-[var(--nl-text-main)] focus:bg-[var(--nl-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
              />
            </label>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3">
            {submissionMode !== "text_only" ? (
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3.5 text-sm font-semibold text-[var(--nl-text-main)] hover:bg-[var(--nl-olive)]">
                <ImagePlus
                  className="h-4 w-4 text-[var(--nl-primary)]"
                  aria-hidden="true"
                />
                <span>{t.attachPhoto}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhoto}
                  className="sr-only"
                />
              </label>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={
                pending ||
                (submissionMode === "image_only"
                  ? !photoFile && !hasPhoto
                  : submissionMode === "text_only"
                    ? !textAnswer.trim()
                    : !textAnswer.trim() && !photoFile)
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-[var(--nl-cream)] transition hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {pending
                  ? t.submitting
                  : latestSubmission
                    ? t.updateBtn
                    : t.submitBtn}
              </span>
            </button>
          </div>

          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Selected work"
              className="max-h-56 rounded-xl border border-[var(--nl-border)] object-contain"
            />
          ) : null}
        </form>
      ) : null}

      {!isGraded && !editing && latestSubmission?.photoLabel ? (
        <p className="text-sm text-[var(--nl-text-muted)]">
          Attached: {latestSubmission.photoLabel}
        </p>
      ) : null}

      {preview ? (
        <PdfPreviewModal item={preview} onClose={() => setPreview(null)} />
      ) : null}
    </section>
  );
}
