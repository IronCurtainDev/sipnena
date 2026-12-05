import { useMemo, useState } from "react";
import { useMutation, useQueries, useQuery } from "@tanstack/react-query";
import {
  pickLocalized,
  type Course,
  type Question,
  type Quiz,
  type Unit,
} from "@/data/courses";
import type { CourseStoreState } from "@/data/courses";
import { getCourse, listOwnCourses } from "./api-courses";
import {
  getCourseQuiz,
  listCourseQuizzes,
  updateCourseQuiz,
} from "./api-courses-learning";
import { buildQuizPaperHtml, printHtmlDocument } from "./quiz-print";
import { detailToCourse, detailToUnits } from "./course-detail-mapper";
import { type NewQuizInput } from "./quiz-create-form";
import { downloadQuizJson, type ParsedQuizPayload } from "./quiz-json-parser";
import {
  questionFromApi,
  quizFromApi,
  toSaveQuizRequest,
} from "./quiz-api-mapper";
import {
  createQuizFromForm,
  importQuizPayloads,
} from "./quiz-workspace-handlers";
import {
  QuizWorkspaceBody,
  type QuizWorkspaceTab,
} from "./quiz-workspace-body";
import { TEACHER_COPY } from "./strings";
import { teacherKeys } from "./teacher-query-keys";

export type { QuizWorkspaceTab };

type ScreenMode = "list" | "create" | "import" | "edit" | "analytics";

interface QuizWorkspaceProps {
  initialTab?: QuizWorkspaceTab;
  showToast: (message: string) => void;
  embedTab?: QuizWorkspaceTab;
}

export function QuizWorkspace({
  initialTab = "quizzes",
  showToast,
  embedTab,
}: QuizWorkspaceProps) {
  const copy = TEACHER_COPY;
  const [tab, setTab] = useState<QuizWorkspaceTab>(embedTab ?? initialTab);
  const [mode, setMode] = useState<ScreenMode>("list");
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [analyticsQuizId, setAnalyticsQuizId] = useState<string | null>(null);
  const [gradeFilter, setGradeFilter] = useState<"all" | number>("all");
  const [subjectFilter, setSubjectFilter] = useState<string>("All");

  const quizzesQuery = useQuery({
    queryKey: teacherKeys.quizzes(),
    queryFn: () => listCourseQuizzes({ limit: 100 }),
  });
  const coursesQuery = useQuery({
    queryKey: teacherKeys.courses(),
    queryFn: () => listOwnCourses({ limit: 50 }),
  });
  const editQuery = useQuery({
    queryKey: teacherKeys.quiz(editingQuizId ?? ""),
    queryFn: () => getCourseQuiz(editingQuizId!),
    enabled: mode === "edit" && Boolean(editingQuizId),
  });

  const owned = coursesQuery.data?.data ?? [];
  const courses: Course[] = useMemo(
    () => owned.map((c) => detailToCourse({ ...c, units: [], lessons: [] })),
    [owned],
  );
  const detailQueries = useQueries({
    queries: owned.map((course) => ({
      queryKey: teacherKeys.course(course.id),
      queryFn: () => getCourse(course.id),
      enabled: (mode === "create" || mode === "import") && owned.length > 0,
    })),
  });
  const units: Unit[] = useMemo(() => {
    const rows: Unit[] = [];
    for (const row of detailQueries) {
      if (row.data) rows.push(...detailToUnits(row.data));
    }
    return rows;
  }, [detailQueries]);

  const quizzes = useMemo(
    () => (quizzesQuery.data?.data ?? []).map(quizFromApi),
    [quizzesQuery.data?.data],
  );
  const activeTab = embedTab ?? tab;
  const editingQuiz =
    mode === "edit" && editQuery.data
      ? quizFromApi(editQuery.data)
      : (quizzes.find((q) => q.id === editingQuizId) ?? null);
  const editingQuestions =
    mode === "edit" && editQuery.data
      ? editQuery.data.questions.map(questionFromApi)
      : [];

  const filteredQuizzes = useMemo(
    () =>
      quizzes.filter((quiz) => {
        if (gradeFilter !== "all" && quiz.grade !== gradeFilter) return false;
        if (subjectFilter !== "All" && quiz.subject !== subjectFilter)
          return false;
        return true;
      }),
    [gradeFilter, quizzes, subjectFilter],
  );

  const listStore = {
    courses,
    units,
    quizzes,
    questions: editingQuestions,
    progress: [],
  } as unknown as CourseStoreState;

  const saveMutation = useMutation({
    mutationFn: async ({
      quiz,
      questions,
    }: {
      quiz: Quiz;
      questions: Question[];
    }) => updateCourseQuiz(quiz.id, toSaveQuizRequest(quiz, questions)),
    onSuccess: async () => {
      await quizzesQuery.refetch();
    },
  });

  const backToList = () => {
    setMode("list");
    setEditingQuizId(null);
    setAnalyticsQuizId(null);
  };

  const handleCreateQuiz = async (input: NewQuizInput) => {
    await createQuizFromForm(input);
    await quizzesQuery.refetch();
    backToList();
    showToast(
      input.status === "published"
        ? copy.quizPublishedToast
        : copy.quizDraftToast,
    );
  };

  const handleImportJson = async (
    payloads: ParsedQuizPayload[],
    placement: Parameters<typeof importQuizPayloads>[1],
  ) => {
    await importQuizPayloads(payloads, placement);
    await quizzesQuery.refetch();
    backToList();
    showToast(
      `Imported ${payloads.length} quiz${payloads.length > 1 ? "zes" : ""} from JSON`,
    );
  };

  const printQuiz = (quiz: Quiz, includeAnswers: boolean) => {
    const questions =
      editQuery.data?.id === quiz.id
        ? editQuery.data.questions.map(questionFromApi)
        : [];
    printHtmlDocument(buildQuizPaperHtml({ quiz, questions, includeAnswers }));
    showToast(`Print dialog opened for ${pickLocalized(quiz.title)}`);
  };

  const exportQuiz = (quiz: Quiz) => {
    const questions =
      editQuery.data?.id === quiz.id
        ? editQuery.data.questions.map(questionFromApi)
        : [];
    downloadQuizJson(quiz, questions);
    showToast(`Exported ${pickLocalized(quiz.title)} as JSON`);
  };

  return (
    <QuizWorkspaceBody
      embedTab={embedTab}
      activeTab={activeTab}
      mode={mode}
      quizzes={quizzes}
      courses={courses}
      units={units}
      filteredQuizzes={filteredQuizzes}
      listStore={listStore}
      gradeFilter={gradeFilter}
      subjectFilter={subjectFilter}
      editingQuiz={editingQuiz}
      editingQuestions={editingQuestions}
      analyticsQuizId={analyticsQuizId}
      showToast={showToast}
      setTab={setTab}
      setMode={setMode}
      setEditingQuizId={setEditingQuizId}
      setAnalyticsQuizId={setAnalyticsQuizId}
      setGradeFilter={setGradeFilter}
      setSubjectFilter={setSubjectFilter}
      backToList={backToList}
      handleCreateQuiz={handleCreateQuiz}
      handleImportJson={handleImportJson}
      persistQuiz={async (quiz, questions) => {
        await saveMutation.mutateAsync({ quiz, questions });
      }}
      printQuiz={printQuiz}
      exportQuiz={exportQuiz}
    />
  );
}
