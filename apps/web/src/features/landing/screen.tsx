import { useNavigate } from "@tanstack/react-router";
import { LandingCtaBanner } from "./landing-cta-banner";
import { LandingFaqSection } from "./landing-faq-section";
import { LandingFooter } from "./landing-footer";
import { LandingGradesSection } from "./landing-grades-section";
import { LandingHero } from "./landing-hero";
import { LandingNavBar } from "./landing-nav-bar";
import { LandingParentsSection } from "./landing-parents-section";
import { LandingStepsSection } from "./landing-steps-section";
import { LandingSubjectsSection } from "./landing-subjects-section";
import { LandingTracksSection } from "./landing-tracks-section";
import { LANDING_STRINGS } from "./strings";

export function SipNenaLandingScreen() {
  const navigate = useNavigate();
  const t = LANDING_STRINGS;

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="sipnena-onboarding relative min-h-svh bg-[var(--sn-page-bg)] text-[var(--sn-text-main)] antialiased">
      <LandingNavBar
        onStartFree={() => void navigate({ to: "/create-account" })}
        onLogin={() => void navigate({ to: "/login" })}
        onScrollToSection={scrollToSection}
        onExploreCourses={() => void navigate({ to: "/student/courses" })}
        t={t}
      />

      <main>
        <LandingHero
          onStartFree={() => void navigate({ to: "/create-account" })}
          onForParents={() => scrollToSection("parents")}
          onWatchSample={() => void navigate({ to: "/student/lesson" })}
          t={t}
        />

        <LandingTracksSection
          onSelectTrack={(track) =>
            void navigate({
              to: "/student/courses",
              search: { track } as never,
            })
          }
        />

        <LandingGradesSection
          onSelectGrade={(gradeNum) => {
            try {
              localStorage.setItem("sipnena_selected_grade", String(gradeNum));
            } catch {
              // Ignore storage restrictions
            }
            void navigate({ to: "/student/courses" });
          }}
          t={t}
        />

        <LandingSubjectsSection
          onSelectSubject={(subjectId) => {
            try {
              localStorage.setItem("sipnena_selected_subject", subjectId);
            } catch {
              // Ignore storage restrictions
            }
            void navigate({ to: "/student/courses" });
          }}
          t={t}
        />

        <LandingStepsSection t={t} />

        <LandingParentsSection
          onHowItWorksForParents={() => void navigate({ to: "/parent" })}
          t={t}
        />

        <LandingFaqSection t={t} />

        <LandingCtaBanner
          onStartFree={() => void navigate({ to: "/create-account" })}
          t={t}
        />
      </main>

      <LandingFooter
        onWhatsAppHelp={() => {
          window.open("https://wa.me/94771234567", "_blank");
        }}
        t={t}
      />
    </div>
  );
}
