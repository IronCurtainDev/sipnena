import { FileDown, FileJson, Plus } from "lucide-react";
import {
  useCoursesStore,
  type Quiz,
} from "@/data/courses";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import { COURSE_CONTENT_COPY } from "./course-content-strings";
import { QuizLibraryCard } from "./quiz-library-card";
import { TEACHER_COPY } from "./strings";

const GRADES = [6, 7, 8, 9, 10, 11] as const;
const SUBJECTS = ["All", "Science", "Mathematics", "ICT", "History"] as const;

export function QuizListSection({
  lang,
  copy,
  content,
  filteredQuizzes,
  store,
  gradeFilter,
  subjectFilter,
  onGradeFilter,
  onSubjectFilter,
  onCreate,
  onImportJson,
  onEdit,
  onAnalytics,
  onPrint,
  onExportJson,
}: {
  lang: AppLanguage;
  copy: (typeof TEACHER_COPY)[AppLanguage];
  content: (typeof COURSE_CONTENT_COPY)[AppLanguage];
  filteredQuizzes: Quiz[];
  store: ReturnType<typeof useCoursesStore>["store"];
  gradeFilter: "all" | number;
  subjectFilter: string;
  onGradeFilter: (v: "all" | number) => void;
  onSubjectFilter: (v: string) => void;
  onCreate: () => void;
  onImportJson: () => void;
  onEdit: (id: string) => void;
  onAnalytics: (id: string) => void;
  onPrint: (quiz: Quiz) => void;
  onExportJson: (quiz: Quiz) => void;
}) {
  return (
    <section data-testid="teacher-quiz-list" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <p className="mb-1.5 text-xs font-bold text-[var(--sn-text-secondary)]">
              {copy.gradeColon}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onGradeFilter("all")}
                className={`min-h-11 rounded-xl px-3 text-sm font-bold ${
                  gradeFilter === "all"
                    ? "bg-[var(--sn-primary)] text-white"
                    : "bg-[var(--sn-olive)] text-[var(--sn-primary)]"
                }`}
              >
                {copy.allGradesFilter}
              </button>
              {GRADES.map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => onGradeFilter(grade)}
                  className={`min-h-11 rounded-xl px-3 text-sm font-bold ${
                    gradeFilter === grade
                      ? "bg-[var(--sn-primary)] text-white"
                      : "bg-[var(--sn-olive)] text-[var(--sn-primary)]"
                  }`}
                >
                  {formatGrade(lang, grade)}
                </button>
              ))}
            </div>
          </div>
          <label className="block text-xs font-bold text-[var(--sn-text-secondary)]">
            <span className="mb-1.5 block">{copy.subjectField}</span>
            <select
              value={subjectFilter}
              onChange={(e) => onSubjectFilter(e.target.value)}
              className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-semibold"
            >
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject === "All"
                    ? copy.allSubjectsFilter
                    : formatSubject(lang, subject)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onImportJson}
            data-testid="teacher-quizzes-import-json-btn"
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[var(--sn-primary)] bg-[var(--sn-surface)] px-4 text-sm font-extrabold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
          >
            <FileJson className="h-4 w-4" aria-hidden="true" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={onCreate}
            data-testid="teacher-quizzes-create-btn"
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-teal-400 px-5 text-sm font-extrabold text-slate-950 hover:bg-teal-300"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{copy.createQuizBtn}</span>
          </button>
        </div>
      </div>

      {filteredQuizzes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-8 text-center text-base text-[var(--sn-text-secondary)]">
          {copy.emptyQuizzes}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <div key={quiz.id} className="space-y-2">
              <QuizLibraryCard
                lang={lang}
                quiz={quiz}
                course={store.courses.find((c) => c.id === quiz.courseId)}
                unit={store.units.find((u) => u.id === quiz.unitId)}
                attemptsCount={
                  store.progress.flatMap((p) =>
                    (p.quizAttempts ?? []).filter((a) => a.quizId === quiz.id),
                  ).length
                }
                questionsWord={content.questionsWord}
                editLabel={content.editQuestions}
                analyticsLabel={copy.analyticsBtn}
                publishedLabel={copy.publishedLabel}
                draftLabel={copy.draftLabel}
                unassignedLabel={copy.unassignedLabel}
                onEdit={() => onEdit(quiz.id)}
                onAnalytics={() => onAnalytics(quiz.id)}
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onPrint(quiz)}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
                >
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Print / PDF paper
                </button>
                <button
                  type="button"
                  onClick={() => onExportJson(quiz)}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
                >
                  <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
                  Export JSON
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
