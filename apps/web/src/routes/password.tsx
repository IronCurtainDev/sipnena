import { useNavigate } from "@tanstack/react-router";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { ForgotPasswordForm } from "@/features/password-recovery/forgot-form";
import { ResetPasswordForm } from "@/features/password-recovery/reset-form";
import { PasswordRecoveryHighlightCard } from "@/features/password-recovery/highlight-card";
import { PASSWORD_STRINGS } from "@/features/password-recovery/strings";

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const t = PASSWORD_STRINGS.en;

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      void navigate({ to: "/login" });
    }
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
        <PasswordRecoveryHighlightCard t={t} mode="forgot" />
        <div className="md:col-span-7 flex flex-col justify-center">
          <ForgotPasswordForm t={t} />
        </div>
      </div>
    </NenaLokaOnboardingShell>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const t = PASSWORD_STRINGS.en;

  const handleBack = () => {
    void navigate({ to: "/login" });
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
        <PasswordRecoveryHighlightCard t={t} mode="reset" />
        <div className="md:col-span-7 flex flex-col justify-center">
          <ResetPasswordForm t={t} />
        </div>
      </div>
    </NenaLokaOnboardingShell>
  );
}
