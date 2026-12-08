import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { CreateAccountHighlightCard } from "./highlight-card";
import { CreateAccountForm } from "./create-account-form";
import { CREATE_ACCOUNT_STRINGS } from "./strings";

export function CreateAccountScreen() {
  const navigate = useNavigate();
  const [formFeedback, setFormFeedback] = useState<{
    type: "info" | "warning" | "success";
    text: string;
  } | null>(null);

  const t = CREATE_ACCOUNT_STRINGS;

  const handleBack = () => {
    void navigate({ to: "/create-account" });
  };

  return (
    <NenaLokaOnboardingShell
      brandSubtitle={t.brandSubtitle}
      topBadge={t.topBadge}
      footer={t.pageBottomFooter}
      onBack={handleBack}
      backAria={t.backBtn}
    >
      <div className="w-full bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <CreateAccountHighlightCard t={t} />
        <CreateAccountForm
          t={t}
          onLoginClick={() => void navigate({ to: "/login/student" })}
          formFeedback={formFeedback}
          setFormFeedback={setFormFeedback}
        />
      </div>
    </NenaLokaOnboardingShell>
  );
}
