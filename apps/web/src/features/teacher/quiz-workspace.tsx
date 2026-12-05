import { useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  addLessonToUnit,
  pickLocalized,
  saveQuizRecord,
  updateLessonFields,
  useCoursesStore,
  type Grade,
  type PublishStatus,
  type Question,
  type Quiz,
} from "@/data/courses";
import { buildQuizPaperHtml, printHtmlDocument } from "./quiz-print";
import { COURSE_CONTENT_COPY } from "./course-content-strings";
import { QuestionBankTab } from "./question-bank-tab";
import { QuizAnalyticsPanel } from "./quiz-analytics-panel";
import { QuizCreateForm, type NewQuizInput } from "./quiz-create-form";
import { QuizEditPanel } from "./quiz-edit-panel";
import { QuizJsonImportPanel } from "./quiz-json-import-panel";
import { downloadQuizJson, type ParsedQuizPayload } from "./quiz-json-parser";
import { QuizListSection } from "./quiz-list-section";
import { TEACHER_COPY } from "./strings";

type ScreenMode = "list" | "create" | "import" | "edit" | "analytics";
export type QuizWorkspaceTab = "quizzes" | "bank";

interface QuizWorkspaceProps {
  initialTab?: QuizWorkspaceTab;
  showToast: (message: string) => void;
  /** Hide inner quizzes/bank switch when parent owns those tabs. */
  embedTab?: QuizWorkspaceTab;
}

export function QuizWorkspace({
  initialTab = "quizzes",
  showToast,
  embedTab,
}: QuizWorkspaceProps) {
  const { store } = useCoursesStore();
  const copy = TEACHER_COPY;
  const content = COURSE_CONTENT_COPY;
  const [tab, setTab] = useState<QuizWorkspaceTab>(embedTab ?? initialTab);
  const [mode, setMode] = useState<ScreenMode>("list");
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [analyticsQuizId, setAnalyticsQuizId] = useState<string | null>(null);
  const [gradeFilter, setGradeFilter] = useState<"all" | number>("all");
  const [subjectFilter, setSubjectFilter] = useState<string>("All");

  const activeTab = embedTab ?? tab;
  const editingQuiz = store.quizzes.find((q) => q.id === editingQuizId) ?? null;

  const filteredQuizzes = useMemo(
    () =>
      store.quizzes.filter((quiz) => {
        if (gradeFilter !== "all" && quiz.grade !== gradeFilter) return false;
        if (subjectFilter !== "All" && quiz.subject !== subjectFilter)
          return false;
        return true;
      }),
    [gradeFilter, store.quizzes, subjectFilter],
  );

  const backToList = () => {
    setMode("list");
    setEditingQuizId(null);
    setAnalyticsQuizId(null);
  };

  const handleCreateQuiz = (input: NewQuizInput) => {
    const status: PublishStatus = input.status;
    const qId = `q-${Date.now()}`;
    const quizId = `tq-${Date.now()}`;
    const question: Question = {
      id: qId,
      prompt: input.prompt,
      options: [...input.options],
      correctIndex: input.correctIndex,
      explanation: input.explanation,
      subject: input.subject,
      grade: (input.grade as Grade) || 8,
      source: "teacher",
      difficulty: 2,
    };
    const newQuiz: Quiz = {
      id: quizId,
      title: input.title,
      subject: input.subject,
      grade: (input.grade as Grade) || 8,
      courseId: input.courseId,
      unitId: input.sectionId,
      questionIds: [qId],
      passMark: 1,
      retriesAllowed: "unlimited",
      dueAt: input.dueAt,
      status,
    };
    saveQuizRecord(newQuiz, [question]);
    const lessonId = addLessonToUnit(
      input.courseId,
      input.sectionId,
      "quiz",
      input.title,
    );
    updateLessonFields(lessonId, { quizId, status, dueAt: input.dueAt });
    backToList();
    showToast(
      status === "published" ? copy.quizPublishedToast : copy.quizDraftToast,
    );
  };

  const printQuiz = (quiz: Quiz, includeAnswers: boolean) => {
    const questions = quiz.questionIds
      .map((id) => store.questions.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q));
    printHtmlDocument(buildQuizPaperHtml({ quiz, questions, includeAnswers }));
    showToast(`Print dialog opened for ${pickLocalized(quiz.title)}`);
  };

  const handleImportJson = (
    quizzes: ParsedQuizPayload[],
    placement: {
      courseId: string;
      sectionId: string;
      statusOverride?: PublishStatus;
    },
  ) => {
    const baseTime = Date.now();
    quizzes.forEach((item, qi) => {
      const quizId = `tq-json-${baseTime}-${qi}`;
      const questions: Question[] = item.questions.map((q, idx) => ({
        id: `q-json-${baseTime}-${qi}-${idx}`,
        prompt: q.prompt,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        subject: item.subject,
        grade: item.grade,
        source: "teacher",
        difficulty: q.difficulty,
      }));
      const status = placement.statusOverride ?? item.status;
      const newQuiz: Quiz = {
        id: quizId,
        title: item.title,
        subject: item.subject,
        grade: item.grade,
        courseId: placement.courseId,
        unitId: placement.sectionId,
        questionIds: questions.map((q) => q.id),
        passMark: item.passMark,
        retriesAllowed: "unlimited",
        status,
      };
      saveQuizRecord(newQuiz, questions);
      if (placement.courseId && placement.sectionId) {
        const lessonId = addLessonToUnit(
          placement.courseId,
          placement.sectionId,
          "quiz",
          item.title,
        );
        updateLessonFields(lessonId, { quizId, status });
      }
    });
    backToList();
    showToast(
      `Imported ${quizzes.length} quiz${quizzes.length > 1 ? "zes" : ""} from JSON`,
    );
  };

  const exportQuiz = (quiz: Quiz) => {
    downloadQuizJson(quiz, store.questions);
    showToast(`Exported ${pickLocalized(quiz.title)} as JSON`);
  };

  return (
    <div className="space-y-4" data-testid="teacher-quiz-workspace">
      {mode === "list" && !embedTab ? (
        <div className="flex gap-2 border-b border-[var(--sn-border)]">
          {(
            [
              ["quizzes", `${copy.quizzesTab} (${store.quizzes.length})`],
              ["bank", `${copy.bankTab} (${store.questions.length})`],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-12 border-b-2 px-4 text-base font-bold ${
                activeTab === id
                  ? "border-[var(--sn-primary)] text-[var(--sn-primary)]"
                  : "border-transparent text-[var(--sn-text-secondary)]"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      ) : null}

      {mode !== "list" ? (
        <button
          type="button"
          onClick={backToList}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[var(--sn-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.backToQuizList}
        </button>
      ) : null}

      {activeTab === "bank" && mode === "list" ? (
        <QuestionBankTab onToast={showToast} />
      ) : null}

      {mode === "create" ? (
        <QuizCreateForm
          copy={copy}
          content={content}
          courses={store.courses}
          sections={store.units}
          onCreate={handleCreateQuiz}
          onCancel={backToList}
        />
      ) : null}

      {mode === "import" ? (
        <QuizJsonImportPanel
          courses={store.courses}
          sections={store.units}
          onImport={handleImportJson}
          onCancel={backToList}
        />
      ) : null}

      {mode === "edit" && editingQuiz ? (
        <QuizEditPanel
          copy={copy}
          content={content}
          quiz={editingQuiz}
          onSave={() => {
            backToList();
            showToast(content.quizUpdated);
          }}
          onCancel={backToList}
        />
      ) : null}

      {mode === "analytics" && analyticsQuizId ? (
        <QuizAnalyticsPanel quizId={analyticsQuizId} onClose={backToList} />
      ) : null}

      {mode === "list" && activeTab === "quizzes" ? (
        <QuizListSection
          copy={copy}
          content={content}
          filteredQuizzes={filteredQuizzes}
          store={store}
          gradeFilter={gradeFilter}
          subjectFilter={subjectFilter}
          onGradeFilter={setGradeFilter}
          onSubjectFilter={setSubjectFilter}
          onCreate={() => setMode("create")}
          onImportJson={() => setMode("import")}
          onEdit={(id) => {
            setAnalyticsQuizId(null);
            setEditingQuizId(id);
            setMode("edit");
          }}
          onAnalytics={(id) => {
            setEditingQuizId(null);
            setAnalyticsQuizId(id);
            setMode("analytics");
          }}
          onPrint={(quiz) => printQuiz(quiz, false)}
          onExportJson={exportQuiz}
        />
      ) : null}
    </div>
  );
}
