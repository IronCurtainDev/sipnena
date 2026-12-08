import { useState } from "react";
import { Navigate, useSearch } from "@tanstack/react-router";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useMinWidth } from "@/hooks/use-min-width";
import { authClient } from "@/lib/auth/client";
import { useOptionalRouteParam } from "@/lib/route-params";
import { COURSE_LESSON_COPY } from "./course-lesson-copy";
import { findQuizReturnLessonId } from "./course-lesson-model";
import { DesktopLessonView } from "./desktop-lesson-view";
import { LessonAccessGate } from "./lesson-access-gate";
import { readingStageShowsOverview } from "./lesson-detail-tabs";
import { MobileLessonView } from "./mobile-lesson-view";
import { VIDEO_LESSON_STRINGS } from "./strings";
import { useLessonBundle } from "./use-lesson-bundle";
import { useLessonScreenActions } from "./use-lesson-screen-actions";

function readLessonIdSearch(raw: unknown): string | null {
  if (!raw || typeof raw !== "object" || !("lessonId" in raw)) return null;
  const value = (raw as { lessonId?: unknown }).lessonId;
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export function NenaLokaVideoLessonScreen(props?: {
  courseIdOverride?: string;
  initialLessonId?: string;
  includeDrafts?: boolean;
  teacherPreview?: boolean;
}) {
  const paramCourseId = useOptionalRouteParam("courseId");
  const { data: session } = authClient.useSession();
  const includeDrafts = props?.teacherPreview
    ? (props.includeDrafts ?? true)
    : false;
  const targetCourseId = props?.courseIdOverride ?? paramCourseId ?? "";
  const { bundle, enrolled, hasAccess, isPending, isError } = useLessonBundle({
    courseId: targetCourseId,
    teacherPreview: props?.teacherPreview,
    includeDrafts,
  });
  const routeLessonId = readLessonIdSearch(useSearch({ strict: false }));
  const initialQueryLessonId = props?.initialLessonId ?? routeLessonId;
  const [activeLessonId, setActiveLessonId] = useState(
    () => initialQueryLessonId ?? bundle?.firstId ?? "tl-1",
  );
  const [prevQueryLessonId, setPrevQueryLessonId] =
    useState(initialQueryLessonId);
  const [activeTab, setActiveTab] = useState<
    "overview" | "notes" | "discussion" | "downloads"
  >("overview");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [lastNonQuizLessonId, setLastNonQuizLessonId] = useState<string | null>(
    null,
  );
  if (initialQueryLessonId !== prevQueryLessonId) {
    setPrevQueryLessonId(initialQueryLessonId);
    if (
      initialQueryLessonId &&
      (!bundle || bundle.byId[initialQueryLessonId])
    ) {
      setActiveLessonId(initialQueryLessonId);
      setIsPlaying(false);
    } else if (!initialQueryLessonId && bundle?.firstId) {
      setActiveLessonId(bundle.firstId);
      setIsPlaying(false);
    }
  }
  const isDesktop = useMinWidth(1024);
  const resolvedCourseId = bundle?.resolvedCourseId ?? targetCourseId;
  const resolvedLessonId =
    bundle && !bundle.byId[activeLessonId]
      ? (bundle.firstId ?? activeLessonId)
      : activeLessonId;
  const activeAuthored = bundle?.byId[resolvedLessonId];
  const isQuizActive = bundle
    ? activeAuthored?.kind === "quiz"
    : resolvedLessonId.startsWith("quiz");
  if (
    readingStageShowsOverview(activeAuthored) &&
    activeTab === "overview"
  ) {
    setActiveTab(
      (activeAuthored?.files.length ?? 0) > 0 ? "downloads" : "notes",
    );
  }
  if (
    bundle &&
    activeAuthored &&
    activeAuthored.kind !== "quiz" &&
    lastNonQuizLessonId !== resolvedLessonId
  ) {
    setLastNonQuizLessonId(resolvedLessonId);
  }
  const quizReturnLessonId = isQuizActive
    ? findQuizReturnLessonId(bundle, resolvedLessonId, lastNonQuizLessonId)
    : null;
  const studentId = session?.user?.id ?? "";
  const isDone = Boolean(
    bundle?.playlist
      .flatMap((section) => section.lessons)
      .find((lesson) => lesson.id === resolvedLessonId)?.isCompleted,
  );
  const t = VIDEO_LESSON_STRINGS;
  const actions = useLessonScreenActions({
    teacherPreview: props?.teacherPreview,
    enrolled,
    courseIdOverride: props?.courseIdOverride,
    resolvedCourseId,
    resolvedLessonId,
    studentId,
    bundle,
  });

  if (paramCourseId && !bundle && !isPending) {
    return (
      <Navigate
        to={props?.teacherPreview ? "/teacher/courses" : "/student/courses"}
      />
    );
  }
  if (!props?.teacherPreview && (isError || (!isPending && !hasAccess))) {
    return <LessonAccessGate signedIn={Boolean(studentId)} />;
  }

  const toggleSave = () => {
    setIsSaved((prev) => {
      const next = !prev;
      actions.showToast(next ? t.savedToBookmarks : "Removed from bookmarks");
      return next;
    });
  };

  const selectLesson = (id: string, locked?: boolean) =>
    actions.handleSelectLesson(id, locked, setActiveLessonId, setIsPlaying);

  const handleBack = () => {
    if (quizReturnLessonId) {
      selectLesson(quizReturnLessonId);
      return;
    }
    actions.goBackToCourse();
  };

  const backLabel = quizReturnLessonId ? "Back to Lesson" : t.breadcrumbBack;

  const shared = {
    t,
    isPlaying,
    onTogglePlay: () => setIsPlaying((prev) => !prev),
    isDone,
    completing: actions.completing,
    savingNote: actions.savingNote,
    canWriteProgress: actions.canWriteProgress,
    onToggleComplete: () => actions.toggleCompleted(isDone),
    onSaveNote: actions.saveStudentNote,
    onProgressReport: actions.reportWatchProgress,
    isSaved,
    onToggleSave: toggleSave,
    activeLessonId: resolvedLessonId,
    onSelectLesson: selectLesson,
    onQuizCompleted: (score: number, total: number, passed: boolean) =>
      actions.recordQuizResult(score, total, passed),
    onLessonFinished: actions.markCompleted,
    onToast: actions.showToast,
    bundle: bundle ?? undefined,
    lessonCopy: bundle ? COURSE_LESSON_COPY : undefined,
    teacherPreview: Boolean(props?.teacherPreview),
    backLabel,
  };

  const lessonViews = isDesktop ? (
    <DesktopLessonView
      {...shared}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      onBackToCourse={handleBack}
      onCourseTitleClick={actions.goBackToCourse}
    />
  ) : (
    <MobileLessonView {...shared} onBack={handleBack} />
  );

  if (props?.teacherPreview) {
    return (
      <div className="nenaloka-onboarding flex min-h-svh flex-col bg-[var(--nl-page-bg)] text-[var(--nl-text-main)] antialiased">
        {lessonViews}
      </div>
    );
  }

  return (
    <NenaLokaPortalShell
      title={bundle?.courseTitle ?? "Lesson"}
      roleOverride="student"
      toastMessage={actions.toastMsg}
    >
      {lessonViews}
    </NenaLokaPortalShell>
  );
}
