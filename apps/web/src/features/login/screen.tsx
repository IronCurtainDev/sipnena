import { useNavigate } from "@tanstack/react-router";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { LoginHighlightCard } from "./highlight-card";
import { LoginForm } from "./login-form";
import { LOGIN_STRINGS, TEACHER_LOGIN_STRINGS } from "./strings";

interface Props {
  role?: "student" | "teacher";
}

export function NenaLokaLoginScreen({ role = "student" }: Props) {
  const navigate = useNavigate();
  const t = role === "teacher" ? TEACHER_LOGIN_STRINGS : LOGIN_STRINGS;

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
        <LoginHighlightCard t={t} />
        <LoginForm
          t={t}
          role={role}
          onCreateAccountClick={() =>
            void navigate({
              to: role === "teacher" ? "/login" : "/create-account/student",
            })
          }
        />
      </div>
    </NenaLokaOnboardingShell>
  );
}
