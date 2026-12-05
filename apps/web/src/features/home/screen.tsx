import { useNavigate } from "@tanstack/react-router";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { HeroBanner } from "./hero-card";
import { ActiveLessonCard } from "./active-lesson-card";
import { MySubjectsSection, NewCoursesSection } from "./courses-and-subjects";
import { HomeAnnouncementsStrip } from "./announcements-strip";
import { HomeDeadlinesStrip } from "./deadlines-strip";
import { HomeShortcuts } from "./home-shortcuts";
import {
  TimetableWidget,
  StudyTipWidget,
  MobileSupportStrip,
} from "./timetable-progress-widgets";
import { HOME_STRINGS } from "./strings";

export function SipNenaHomeScreen() {
  const navigate = useNavigate();
  const { toast, showToast } = useToastMessage();
  const t = HOME_STRINGS;

  return (
    <SipNenaPortalShell
      title="Today"
      roleOverride="student"
      toastMessage={toast}
    >
      <HeroBanner onToggleOffline={() => showToast(t.statusOfflineReady)} />

      <ActiveLessonCard
        onContinue={(courseId, lessonId) =>
          void navigate({
            to: "/student/courses/$courseId/lesson",
            params: { courseId: courseId || "" },
            search: lessonId ? { lessonId } : undefined,
          })
        }
      />

      <MobileSupportStrip
        onJoinSession={() => void navigate({ to: "/student/live" })}
      />

      <HomeShortcuts />

      <HomeDeadlinesStrip />

      <HomeAnnouncementsStrip />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(380px,0.95fr)] xl:grid-cols-[minmax(0,1.4fr)_minmax(420px,1fr)]">
        <div className="min-w-0 space-y-5">
          <MySubjectsSection
            onSubjectClick={(id) => {
              try {
                if (id !== "all")
                  localStorage.setItem("sipnena_selected_subject", id);
              } catch {
                // Ignore storage restrictions
              }
              void navigate({ to: "/student/courses" });
            }}
          />

          <NewCoursesSection
            onCourseClick={(courseId) => {
              void navigate({
                to: "/student/courses/$courseId",
                params: { courseId },
              });
            }}
          />
        </div>

        <aside
          aria-label="Timetable and term progress"
          className="hidden gap-3 sm:grid sm:grid-cols-2 lg:sticky lg:top-5 lg:grid-cols-1 lg:h-[calc(100svh-2.5rem)] lg:overflow-y-auto lg:content-start"
        >
          <TimetableWidget
            onJoinSession={() => void navigate({ to: "/student/live" })}
          />
          <StudyTipWidget />
        </aside>
      </div>
    </SipNenaPortalShell>
  );
}
