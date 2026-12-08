import { ArrowLeft } from "lucide-react";
import type { Course, Question, Quiz, Unit } from "@/data/courses";
import type { CourseStoreState } from "@/data/courses";
import { COURSE_CONTENT_COPY } from "./course-content-strings";
import { QuestionBankTab } from "./question-bank-tab";
import { QuizAnalyticsPanel } from "./quiz-analytics-panel";
import { QuizCreateForm, type NewQuizInput } from "./quiz-create-form";
import { QuizEditPanel } from "./quiz-edit-panel";
import { QuizJsonImportPanel } from "./quiz-json-import-panel";
import type { ParsedQuizPayload } from "./quiz-json-parser";
import { QuizListSection } from "./quiz-list-section";
import { importQuizPayloads } from "./quiz-workspace-handlers";
import { TEACHER_COPY } from "./strings";

export type QuizWorkspaceTab = "quizzes" | "bank";
type ScreenMode = "list" | "create" | "import" | "edit" | "analytics";

interface Props {
  embedTab?: QuizWorkspaceTab;
  activeTab: QuizWorkspaceTab;
  mode: ScreenMode;
  quizzes: Quiz[];
  courses: Course[];
  units: Unit[];
  filteredQuizzes: Quiz[];
  listStore: CourseStoreState;
  gradeFilter: "all" | number;
  subjectFilter: string;
  editingQuiz: Quiz | null;
  editingQuestions: Question[];
  analyticsQuizId: string | null;
  showToast: (message: string) => void;
  setTab: (tab: QuizWorkspaceTab) => void;
  setMode: (mode: ScreenMode) => void;
  setEditingQuizId: (id: string | null) => void;
  setAnalyticsQuizId: (id: string | null) => void;
  setGradeFilter: (value: "all" | number) => void;
  setSubjectFilter: (value: string) => void;
  backToList: () => void;
  handleCreateQuiz: (input: NewQuizInput) => Promise<void>;
  handleImportJson: (
    payloads: ParsedQuizPayload[],
    placement: Parameters<typeof importQuizPayloads>[1],
  ) => Promise<void>;
  persistQuiz: (quiz: Quiz, questions: Question[]) => Promise<void>;
  printQuiz: (quiz: Quiz, includeAnswers: boolean) => void;
  exportQuiz: (quiz: Quiz) => void;
}

export function QuizWorkspaceBody(props: Props) {
  const copy = TEACHER_COPY;
  const content = COURSE_CONTENT_COPY;

  return (
    <div className="space-y-4" data-testid="teacher-quiz-workspace">
      {props.mode === "list" && !props.embedTab ? (
        <div className="flex gap-2 border-b border-[var(--nl-border)]">
          {(
            [
              ["quizzes", `${copy.quizzesTab} (${props.quizzes.length})`],
              ["bank", copy.bankTab],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => props.setTab(id)}
              className={`min-h-12 border-b-2 px-4 text-base font-bold ${
                props.activeTab === id
                  ? "border-[var(--nl-primary)] text-[var(--nl-primary)]"
                  : "border-transparent text-[var(--nl-text-secondary)]"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      ) : null}

      {props.mode !== "list" ? (
        <button
          type="button"
          onClick={props.backToList}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[var(--nl-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.backToQuizList}
        </button>
      ) : null}

      {props.activeTab === "bank" && props.mode === "list" ? (
        <QuestionBankTab onToast={props.showToast} />
      ) : null}

      {props.mode === "create" ? (
        <QuizCreateForm
          copy={copy}
          content={content}
          courses={props.courses}
          sections={props.units}
          onCreate={(input) => void props.handleCreateQuiz(input)}
          onCancel={props.backToList}
        />
      ) : null}

      {props.mode === "import" ? (
        <QuizJsonImportPanel
          courses={props.courses}
          sections={props.units}
          onImport={(payload, placement) =>
            void props.handleImportJson(payload, placement)
          }
          onCancel={props.backToList}
        />
      ) : null}

      {props.mode === "edit" && props.editingQuiz ? (
        <QuizEditPanel
          copy={copy}
          content={content}
          quiz={props.editingQuiz}
          bankQuestions={props.editingQuestions}
          persistQuiz={async (quiz, questions) => {
            await props.persistQuiz(quiz, questions);
          }}
          onSave={() => {
            props.backToList();
            props.showToast(content.quizUpdated);
          }}
          onCancel={props.backToList}
        />
      ) : null}

      {props.mode === "analytics" && props.analyticsQuizId ? (
        <QuizAnalyticsPanel
          quizId={props.analyticsQuizId}
          onClose={props.backToList}
        />
      ) : null}

      {props.mode === "list" && props.activeTab === "quizzes" ? (
        <QuizListSection
          copy={copy}
          content={content}
          filteredQuizzes={props.filteredQuizzes}
          store={props.listStore}
          gradeFilter={props.gradeFilter}
          subjectFilter={props.subjectFilter}
          onGradeFilter={props.setGradeFilter}
          onSubjectFilter={props.setSubjectFilter}
          onCreate={() => props.setMode("create")}
          onImportJson={() => props.setMode("import")}
          onEdit={(id) => {
            props.setAnalyticsQuizId(null);
            props.setEditingQuizId(id);
            props.setMode("edit");
          }}
          onAnalytics={(id) => {
            props.setEditingQuizId(null);
            props.setAnalyticsQuizId(id);
            props.setMode("analytics");
          }}
          onPrint={(quiz) => props.printQuiz(quiz, false)}
          onExportJson={props.exportQuiz}
        />
      ) : null}
    </div>
  );
}
