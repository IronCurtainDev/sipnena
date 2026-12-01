import { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Copy,
  FileJson,
  Upload,
  AlertTriangle,
} from "lucide-react";
import {
  pickLocalized,
  type Course,
  type PublishStatus,
  type Unit,
} from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import {
  parseQuizJsonInput,
  SAMPLE_QUIZ_JSON,
  type ParsedQuizPayload,
} from "./quiz-json-parser";

interface QuizJsonImportPanelProps {
  lang: AppLanguage;
  courses: Course[];
  sections: Unit[];
  onImport: (
    quizzes: ParsedQuizPayload[],
    placement: {
      courseId: string;
      sectionId: string;
      statusOverride?: PublishStatus;
    },
  ) => void;
  onCancel: () => void;
}

export function QuizJsonImportPanel({
  lang,
  courses,
  sections,
  onImport,
  onCancel,
}: QuizJsonImportPanelProps) {
  const [rawJson, setRawJson] = useState(SAMPLE_QUIZ_JSON);
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [sectionId, setSectionId] = useState("");
  const [statusOverride, setStatusOverride] = useState<"json" | PublishStatus>(
    "json",
  );
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const courseSections = useMemo(
    () => sections.filter((s) => !courseId || s.courseId === courseId),
    [courseId, sections],
  );

  const parsed = useMemo(() => parseQuizJsonInput(rawJson), [rawJson]);

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawJson(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleCopySample = () => {
    void navigator.clipboard?.writeText(SAMPLE_QUIZ_JSON);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = () => {
    if (!parsed.ok) return;
    onImport(parsed.quizzes, {
      courseId,
      sectionId,
      statusOverride: statusOverride === "json" ? undefined : statusOverride,
    });
  };

  return (
    <section
      data-testid="teacher-quiz-json-import"
      className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[var(--sn-text-main)]">
            <FileJson
              className="h-5 w-5 text-[var(--sn-primary)]"
              aria-hidden="true"
            />
            Import Quiz from JSON
          </h2>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            Paste JSON or upload a <code>.json</code> file to auto-generate a
            full quiz with all questions in local storage.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload .json
          </button>
          <button
            type="button"
            onClick={() => setRawJson(SAMPLE_QUIZ_JSON)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
          >
            Load sample
          </button>
          <button
            type="button"
            onClick={handleCopySample}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {copied ? "Copied!" : "Copy sample"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="block text-xs font-bold text-[var(--sn-text-secondary)]">
          <span className="mb-1 block">Course (optional)</span>
          <select
            value={courseId}
            onChange={(e) => {
              setCourseId(e.target.value);
              setSectionId("");
            }}
            className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-semibold text-[var(--sn-text-main)]"
          >
            <option value="">Unassigned</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {pickLocalized(c.title, lang)}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-bold text-[var(--sn-text-secondary)]">
          <span className="mb-1 block">Unit / Section (optional)</span>
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-semibold text-[var(--sn-text-main)]"
          >
            <option value="">Unassigned</option>
            {courseSections.map((s) => (
              <option key={s.id} value={s.id}>
                {pickLocalized(s.title, lang)}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-bold text-[var(--sn-text-secondary)]">
          <span className="mb-1 block">Publish status</span>
          <select
            value={statusOverride}
            onChange={(e) =>
              setStatusOverride(e.target.value as "json" | PublishStatus)
            }
            className="min-h-11 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-semibold text-[var(--sn-text-main)]"
          >
            <option value="json">Use status from JSON</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>
      </div>

      <textarea
        value={rawJson}
        onChange={(e) => setRawJson(e.target.value)}
        rows={12}
        spellCheck={false}
        data-testid="teacher-quiz-json-textarea"
        placeholder='{"title": "...", "questions": [...]}'
        className="w-full rounded-2xl border border-[var(--sn-border)] bg-slate-950 p-4 font-mono text-xs text-slate-100 focus:border-[var(--sn-primary)] focus:outline-none"
      />

      {parsed.ok ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm">
          <p className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Ready to import {parsed.quizzes.length} quiz
            {parsed.quizzes.length > 1 ? "zes" : ""} (
            {parsed.quizzes.reduce((sum, q) => sum + q.questions.length, 0)}{" "}
            questions total)
          </p>
          <ul className="mt-2 space-y-1 text-xs text-[var(--sn-text-secondary)]">
            {parsed.quizzes.map((q, idx) => (
              <li key={idx}>
                • <strong>{pickLocalized(q.title, lang)}</strong> — {q.subject},
                Grade {q.grade} ({q.questions.length} questions, pass mark{" "}
                {q.passMark})
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm font-semibold text-amber-800 dark:text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {parsed.error}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-xl border border-[var(--sn-border)] px-4 text-sm font-bold text-[var(--sn-text-main)]"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!parsed.ok}
          onClick={handleSubmit}
          data-testid="teacher-quiz-json-submit"
          className="min-h-11 rounded-xl bg-teal-400 px-5 text-sm font-extrabold text-slate-950 hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Generate &amp; Save Quiz
        </button>
      </div>
    </section>
  );
}
