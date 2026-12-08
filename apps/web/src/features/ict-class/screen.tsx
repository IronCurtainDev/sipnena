import { useEffect } from "react";
import { brand } from "@/lib/brand";
import { IctBenefits } from "./ict-benefits";
import { IctFooter } from "./ict-footer";
import { IctHero } from "./ict-hero";
import { IctMentor } from "./ict-mentor";
import { IctNav } from "./ict-nav";
import { IctSchedule } from "./ict-schedule";
import { IctStickyWhatsapp } from "./ict-sticky-whatsapp";
import { ICT_STRINGS } from "./strings";

export function IctClassLandingScreen() {
  const t = ICT_STRINGS;

  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.getAttribute("content") ?? "";
    document.title = t.pageTitle;
    description?.setAttribute("content", t.pageDescription);
    return () => {
      document.title = previousTitle || brand.name;
      if (description) {
        description.setAttribute(
          "content",
          previousDescription || brand.description,
        );
      }
    };
  }, [t.pageDescription, t.pageTitle]);

  const scrollToSection = (sectionId: string) => {
    if (sectionId === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      document.getElementById("top")?.focus({ preventScroll: true });
      return;
    }
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth" });
    el.focus({ preventScroll: true });
  };

  return (
    <div
      id="top"
      tabIndex={-1}
      className="ict-class-landing relative min-h-svh antialiased outline-none"
      data-testid="ict-class-landing"
    >
      <IctNav t={t} onScrollTo={scrollToSection} />
      <main className="pb-24 md:pb-0">
        <IctHero t={t} />
        <IctSchedule t={t} />
        <IctBenefits t={t} />
        <IctMentor t={t} />
      </main>
      <IctFooter t={t} />
      <IctStickyWhatsapp t={t} />
    </div>
  );
}
