import { useNavigate } from "@tanstack/react-router";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { HeroBanner } from "./hero-card";
import { ActiveLessonCard } from "./active-lesson-card";
import { MySubjectsSection, NewCoursesSection } from "./courses-and-subjects";
import { HomeAnnouncementsStrip } from "./announcements-strip";
import { HomeShortcuts } from "./home-shortcuts";
import {
  TimetableWidget,
  StudyTipWidget,
  MobileSupportStrip,
} from "./timetable-progress-widgets";
import { HOME_STRINGS } from "./strings";

function todayTitle(lang: "en" | "si" | "ta") {
  if (lang === "si") return "අද";
  if (lang === "ta") return "இன்று";
  return "Today";
}

export function SipNenaHomeScreen() {
  const navigate = useNavigate();
  const [lang, setLang] = useSipNenaLanguage();
  const { toast, showToast } = useToastMessage();
  const t = HOME_STRINGS[lang];

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={todayTitle(lang)}
      roleOverride="student"
      toastMessage={toast}
    >
      <HeroBanner
        lang={lang}
        onToggleOffline={() => showToast(t.statusOfflineReady)}
      />

      <ActiveLessonCard
        lang={lang}
        onContinue={(courseId, lessonId) =>
          void navigate({
            to: "/courses/$courseId/lesson",
            params: { courseId: courseId || "" },
            search: lessonId ? { lessonId } : undefined,
          })
        }
      />

      <MobileSupportStrip
        lang={lang}
        onJoinSession={() => void navigate({ to: "/live" })}
      />

      <HomeShortcuts lang={lang} />

      <HomeAnnouncementsStrip lang={lang} />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(380px,0.95fr)] xl:grid-cols-[minmax(0,1.4fr)_minmax(420px,1fr)]">
        <div className="min-w-0 space-y-5">
          <MySubjectsSection
            lang={lang}
            onSubjectClick={(id) => {
              try {
                if (id !== "all")
                  localStorage.setItem("sipnena_selected_subject", id);
              } catch {
                // Ignore storage restrictions
              }
              void navigate({ to: "/courses" });
            }}
          />

          <NewCoursesSection
            lang={lang}
            onCourseClick={(courseId) => {
              void navigate({
                to: "/courses/$courseId",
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
            lang={lang}
            onJoinSession={() => void navigate({ to: "/live" })}
          />
          <StudyTipWidget lang={lang} />
        </aside>
      </div>
    </SipNenaPortalShell>
  );
}
