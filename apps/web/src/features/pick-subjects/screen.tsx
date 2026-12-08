import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { updateStudentMe } from "@/features/student/api-student-me";
import { syncLocalStudentProfile } from "@/features/student/sync-local-student-profile";
import { usePrototypeState } from "@/lib/prototype-state";
import { DEFAULT_SELECTED_SUBJECTS } from "./config";
import { PickSubjectsHighlightCard } from "./highlight-card";
import { PickSubjectsContent } from "./content";
import { PICK_SUBJECTS_STRINGS, type PickSubjectsStrings } from "./strings";

export function PickSubjectsScreen() {
  const navigate = useNavigate();
  const { state, setGrade, update } = usePrototypeState();
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedSubjects, setSelectedSubjects] = useState<
    Record<string, boolean>
  >(() => {
    const init: Record<string, boolean> = {};
    DEFAULT_SELECTED_SUBJECTS.forEach((id) => {
      init[id] = true;
    });
    return init;
  });

  const t: PickSubjectsStrings = PICK_SUBJECTS_STRINGS;

  const handleBack = () => {
    void navigate({ to: "/select-medium" });
  };

  const toggleSubject = (id: string) => {
    setSelectedSubjects((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSelectBasket = (
    basketId: "basket1" | "basket2" | "basket3",
    optionId: string,
  ) => {
    update((prev) => ({
      ...prev,
      olBaskets: { ...prev.olBaskets, [basketId]: optionId },
    }));
  };

  const handleProceed = () => {
    const chosen =
      state.grade >= 10
        ? [
            "maths",
            "science",
            "english",
            "firstLang",
            "history",
            state.olBaskets.basket1,
            state.olBaskets.basket2,
            state.olBaskets.basket3,
          ].filter(Boolean)
        : Object.keys(selectedSubjects).filter((id) => selectedSubjects[id]);
    if (chosen.length === 0) {
      setErrorMessage("Select at least one subject to continue.");
      return;
    }
    setSaving(true);
    setErrorMessage(null);
    void updateStudentMe({ subjects: chosen })
      .then((profile) => {
        update((prev) => ({ ...prev, selectedSubjects: profile.subjects }));
        syncLocalStudentProfile({
          grade: profile.grade,
          medium: profile.medium,
          subjects: profile.subjects,
        });
        void navigate({ to: "/preparing-courses" });
      })
      .catch((err: unknown) => {
        setErrorMessage(
          err instanceof Error ? err.message : "Could not save subjects.",
        );
      })
      .finally(() => setSaving(false));
  };

  return (
    <NenaLokaOnboardingShell
      brandSubtitle={t.brandSubtitle}
      topBadge={t.topBadge}
      footer={t.footerText}
      onBack={handleBack}
      backAria={t.backBtn}
    >
      <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-page-enter">
        <PickSubjectsHighlightCard t={t} />
        <PickSubjectsContent
          t={t}
          grade={state.grade}
          onChangeGrade={setGrade}
          olBaskets={state.olBaskets}
          onSelectBasket={handleSelectBasket}
          selectedSubjects={selectedSubjects}
          onToggleSubject={toggleSubject}
          onProceed={handleProceed}
          saving={saving}
          errorMessage={errorMessage}
        />
      </div>
    </NenaLokaOnboardingShell>
  );
}
