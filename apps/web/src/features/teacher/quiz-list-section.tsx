import { FileDown, FileJson, Plus } from "lucide-react";
import { useCoursesStore, type Quiz } from "@/data/courses";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import { COURSE_CONTENT_COPY } from "./course-content-strings";
import { QuizLibraryCard } from "./quiz-library-card";
import { TEACHER_COPY } from "./strings";

const GRADES = [6, 7, 8, 9, 10, 11] as const;
const SUBJECTS = ["All", "Science", "Mathematics", "ICT", "History"] as const;

export function QuizListSection({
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
  copy: typeof TEACHER_COPY;
  content: typeof COURSE_CONTENT_COPY;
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
            <p className="mb-1.5 text-xs font-bold text-[var(--nl-text-secondary)]">
              {copy.gradeColon}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onGradeFilter("all")}
                className={`min-h-11 rounded-xl px-3 text-sm font-bold ${
                  gradeFilter === "all"
                    ? "bg-[var(--nl-primary)] text-white"
                    : "bg-[var(--nl-olive)] text-[var(--nl-primary)]"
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
                      ? "bg-[var(--nl-primary)] text-white"
                      : "bg-[var(--nl-olive)] text-[var(--nl-primary)]"
                  }`}
                >
                  {formatGrade("en", grade)}
                </button>
              ))}
            </div>
          </div>
          <label className="block text-xs font-bold text-[var(--nl-text-secondary)]">
            <span className="mb-1.5 block">{copy.subjectField}</span>
            <select
              value={subjectFilter}
              onChange={(e) => onSubjectFilter(e.target.value)}
              className="min-h-11 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-3 text-sm font-semibold"
            >
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject === "All"
                    ? copy.allSubjectsFilter
                    : formatSubject("en", subject)}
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
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[var(--nl-primary)] bg-[var(--nl-surface)] px-4 text-sm font-extrabold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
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
        <div className="rounded-3xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center text-base text-[var(--nl-text-secondary)]">
          {copy.emptyQuizzes}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <div key={quiz.id} className="space-y-2">
              <QuizLibraryCard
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
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--nl-border)] px-3 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
                >
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Print / PDF paper
                </button>
                <button
                  type="button"
                  onClick={() => onExportJson(quiz)}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--nl-border)] px-3 text-xs font-bold text-[var(--nl-text-main)] hover:bg-[var(--nl-olive)]"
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
