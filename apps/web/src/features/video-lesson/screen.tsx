import { useState } from "react";
import { Navigate } from "@tanstack/react-router";
import { MobileBottomNav } from "@/features/home/nav-bars";
import { useMinWidth } from "@/hooks/use-min-width";
import { authClient } from "@/lib/auth/client";
import { useOptionalRouteParam } from "@/lib/route-params";
import { COURSE_LESSON_COPY } from "./course-lesson-copy";
import { DesktopLessonView } from "./desktop-lesson-view";
import { LessonAccessGate } from "./lesson-access-gate";
import { MobileLessonView } from "./mobile-lesson-view";
import { VIDEO_LESSON_STRINGS } from "./strings";
import { useLessonBundle } from "./use-lesson-bundle";
import { useLessonScreenActions } from "./use-lesson-screen-actions";

function readSearchParam(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

export function SipNenaVideoLessonScreen(props?: {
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
  const { bundle, hasAccess, isPending, isError } = useLessonBundle({
    courseId: targetCourseId,
    teacherPreview: props?.teacherPreview,
    includeDrafts,
  });
  const initialQueryLessonId =
    props?.initialLessonId ?? readSearchParam("lessonId");
  const [activeLessonId, setActiveLessonId] = useState(
    () => initialQueryLessonId ?? bundle?.firstId ?? "tl-1",
  );
  const [prevQueryLessonId, setPrevQueryLessonId] =
    useState(initialQueryLessonId);
  if (initialQueryLessonId !== prevQueryLessonId) {
    setPrevQueryLessonId(initialQueryLessonId);
    if (initialQueryLessonId && bundle?.byId[initialQueryLessonId]) {
      setActiveLessonId(initialQueryLessonId);
    }
  }
  const [activeTab, setActiveTab] = useState<
    "overview" | "notes" | "discussion" | "downloads"
  >("overview");
  const [activeNav, setActiveNav] = useState("courses");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const isDesktop = useMinWidth(1024);
  const resolvedCourseId = bundle?.resolvedCourseId ?? targetCourseId;
  const resolvedLessonId =
    bundle && !bundle.byId[activeLessonId]
      ? (bundle.firstId ?? activeLessonId)
      : activeLessonId;
  const studentId = session?.user?.id ?? "";
  const isDone = Boolean(
    bundle?.playlist
      .flatMap((section) => section.lessons)
      .find((lesson) => lesson.id === resolvedLessonId)?.isCompleted,
  );
  const t = VIDEO_LESSON_STRINGS;
  const actions = useLessonScreenActions({
    teacherPreview: props?.teacherPreview,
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

  return (
    <div className="sipnena-onboarding flex min-h-svh flex-col bg-[var(--sn-page-bg)] text-[var(--sn-text-main)] antialiased">
      {isDesktop ? (
        <DesktopLessonView
          t={t}
          activeNav={activeNav}
          onNavTab={(tab) => actions.handleNavTab(tab, setActiveNav)}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((prev) => !prev)}
          isDone={isDone}
          onToggleDone={() =>
            isDone
              ? actions.showToast("Already completed")
              : actions.markCompleted()
          }
          isSaved={isSaved}
          onToggleSave={() => {
            setIsSaved((prev) => {
              const next = !prev;
              actions.showToast(
                next ? t.savedToBookmarks : "Removed from bookmarks",
              );
              return next;
            });
          }}
          activeLessonId={resolvedLessonId}
          onSelectLesson={(id, locked) =>
            actions.handleSelectLesson(
              id,
              locked,
              setActiveLessonId,
              setIsPlaying,
            )
          }
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onBackToCourse={actions.goBackToCourse}
          onQuizCompleted={actions.markCompleted}
          onToast={actions.showToast}
          bundle={bundle ?? undefined}
          lessonCopy={bundle ? COURSE_LESSON_COPY : undefined}
          teacherPreview={Boolean(props?.teacherPreview)}
        />
      ) : (
        <>
          <MobileLessonView
            t={t}
            isDone={isDone}
            onToggleDone={() =>
              isDone
                ? actions.showToast("Already completed")
                : actions.markCompleted()
            }
            isSaved={isSaved}
            onToggleSave={() => {
              setIsSaved((prev) => {
                const next = !prev;
                actions.showToast(
                  next ? t.savedToBookmarks : "Removed from bookmarks",
                );
                return next;
              });
            }}
            activeLessonId={resolvedLessonId}
            onSelectLesson={(id, locked) =>
              actions.handleSelectLesson(
                id,
                locked,
                setActiveLessonId,
                setIsPlaying,
              )
            }
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((prev) => !prev)}
            onBack={actions.goBackToCourse}
            bundle={bundle ?? undefined}
            lessonCopy={bundle ? COURSE_LESSON_COPY : undefined}
            onNavTab={(tab) => actions.handleNavTab(tab, setActiveNav)}
            onQuizCompleted={actions.markCompleted}
            onToast={actions.showToast}
            teacherPreview={Boolean(props?.teacherPreview)}
          />
          {!props?.teacherPreview ? (
            <MobileBottomNav
              activeTab={activeNav}
              onTabChange={(tab) => actions.handleNavTab(tab, setActiveNav)}
            />
          ) : null}
        </>
      )}
      {actions.toastMsg ? (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-24 right-4 z-50 flex items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-2xl sm:bottom-6 sm:right-6"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-[var(--sn-primary)]"
          />
          <span>{actions.toastMsg}</span>
        </aside>
      ) : null}
    </div>
  );
}
