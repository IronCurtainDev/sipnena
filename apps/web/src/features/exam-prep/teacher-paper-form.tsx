import { Plus } from "lucide-react";
import type { Quiz } from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import { pickLocalized } from "@/data/courses";
import {
  PAPER_KIND_LABELS,
  PAPER_KINDS,
  type ManagedPaper,
  type PaperKind,
} from "./store";

const fieldClass =
  "min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-bg)] px-3 text-sm text-[var(--sn-text-main)]";

export interface PaperFormState {
  title: string;
  category: PaperKind;
  subject: string;
  grade: number;
  year: number;
  term: "Term 1" | "Term 2" | "Term 3";
  province: string;
  medium: ManagedPaper["medium"];
  paperType: ManagedPaper["paperType"];
  durationMinutes: number;
  totalMarks: number;
  markingSchemeNote: string;
  linkedQuizId: string;
}

interface TeacherPaperFormProps {
  lang: AppLanguage;
  quizzes: Quiz[];
  form: PaperFormState;
  setForm: (patch: Partial<PaperFormState>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function TeacherPaperForm({
  lang,
  quizzes,
  form,
  setForm,
  onSubmit,
}: TeacherPaperFormProps) {
  const needsTerm = form.category === "semester-paper";
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs"
      data-testid="teacher-exam-prep-paper-form"
    >
      <h2 className="text-base font-extrabold text-[var(--sn-text-main)]">
        Add paper
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <select
          value={form.category}
          onChange={(e) => setForm({ category: e.target.value as PaperKind })}
          className={fieldClass}
          aria-label="Paper kind"
        >
          {PAPER_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {PAPER_KIND_LABELS[kind]}
            </option>
          ))}
        </select>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm({ title: e.target.value })}
          placeholder="Paper title"
          className={fieldClass}
        />
        <select
          value={form.subject}
          onChange={(e) => setForm({ subject: e.target.value })}
          className={fieldClass}
        >
          {[
            "Mathematics",
            "Science",
            "English",
            "ICT",
            "History",
            "Sinhala",
            "Tamil",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={form.medium}
          onChange={(e) =>
            setForm({ medium: e.target.value as ManagedPaper["medium"] })
          }
          className={fieldClass}
        >
          <option value="English">English Medium</option>
          <option value="Sinhala">Sinhala Medium</option>
          <option value="Tamil">Tamil Medium</option>
        </select>
        <select
          value={form.grade}
          onChange={(e) => setForm({ grade: Number(e.target.value) })}
          className={fieldClass}
        >
          {[6, 7, 8, 9, 10, 11].map((g) => (
            <option key={g} value={g}>
              Grade {g}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={2010}
          max={2030}
          value={form.year}
          onChange={(e) => setForm({ year: Number(e.target.value) })}
          className={fieldClass}
        />
        <select
          value={form.paperType}
          onChange={(e) =>
            setForm({
              paperType: e.target.value as ManagedPaper["paperType"],
            })
          }
          className={fieldClass}
        >
          <option value="Full Paper">Full Paper</option>
          <option value="Part I MCQ">Part I MCQ</option>
          <option value="Part II Structured & Essay">
            Part II Structured & Essay
          </option>
        </select>
        {needsTerm ? (
          <>
            <select
              value={form.term}
              onChange={(e) =>
                setForm({
                  term: e.target.value as "Term 1" | "Term 2" | "Term 3",
                })
              }
              className={fieldClass}
            >
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>
            <input
              type="text"
              value={form.province}
              onChange={(e) => setForm({ province: e.target.value })}
              placeholder="Province / School"
              className={fieldClass}
            />
          </>
        ) : null}
        <input
          type="number"
          min={15}
          max={300}
          value={form.durationMinutes}
          onChange={(e) => setForm({ durationMinutes: Number(e.target.value) })}
          className={fieldClass}
        />
        <input
          type="number"
          min={10}
          max={200}
          value={form.totalMarks}
          onChange={(e) => setForm({ totalMarks: Number(e.target.value) })}
          className={fieldClass}
        />
        <select
          value={form.linkedQuizId}
          onChange={(e) => setForm({ linkedQuizId: e.target.value })}
          className={fieldClass}
          aria-label="Link quiz for PDF"
        >
          <option value="">No linked quiz (cover only)</option>
          {quizzes.map((quiz) => (
            <option key={quiz.id} value={quiz.id}>
              {pickLocalized(quiz.title, lang)} · G{quiz.grade ?? "?"}
            </option>
          ))}
        </select>
      </div>
      <input
        type="text"
        value={form.markingSchemeNote}
        onChange={(e) => setForm({ markingSchemeNote: e.target.value })}
        placeholder="Marking scheme / teacher note (optional)"
        className={`w-full ${fieldClass}`}
      />
      <button
        type="submit"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--sn-primary)] px-4 py-2 text-sm font-bold text-white hover:opacity-90"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Publish paper
      </button>
    </form>
  );
}
