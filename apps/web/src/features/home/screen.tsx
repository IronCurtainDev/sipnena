import { useNavigate } from "@tanstack/react-router";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { HeroBanner } from "./hero-card";
import { ActiveLessonCard } from "./active-lesson-card";
import { MySubjectsSection, NewCoursesSection } from "./courses-and-subjects";
import { HomeAnnouncementsStrip } from "./announcements-strip";
import { HomeShortcuts } from "./home-shortcuts";

export function NenaLokaHomeScreen() {
  const navigate = useNavigate();
  const { toast } = useToastMessage();

  return (
    <NenaLokaPortalShell
      title="Today"
      roleOverride="student"
      toastMessage={toast}
    >
      <HeroBanner />

      <ActiveLessonCard
        onContinue={(courseId, lessonId) =>
          void navigate({
            to: "/student/courses/$courseId/lesson",
            params: { courseId: courseId || "" },
            search: lessonId ? { lessonId } : undefined,
          })
        }
      />

      <HomeShortcuts />

      <HomeAnnouncementsStrip />

      <div className="min-w-0 space-y-5">
        <MySubjectsSection
          onSubjectClick={(id) => {
            try {
              if (id !== "all")
                localStorage.setItem("nenaloka_selected_subject", id);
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
    </NenaLokaPortalShell>
  );
}
