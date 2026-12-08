import { Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, GraduationCap, Users } from "lucide-react";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { safeRedirect, searchParam } from "@/lib/auth/redirect";
import { RoleChoiceCard } from "./role-choice-card";
import { ROLE_CHOOSE_STRINGS } from "./role-choose-strings";

interface Props {
  mode?: "login" | "register";
}

/** Public entry is login-only; `mode` kept for call-site compatibility. */
export function CreateAccountRoleChooseScreen({ mode: _mode = "login" }: Props) {
  const navigate = useNavigate();
  const rawRedirect = searchParam("redirect");
  const redirect = rawRedirect ? safeRedirect(rawRedirect, "") : "";

  const t = ROLE_CHOOSE_STRINGS;
  const redirectSearch = redirect ? { redirect } : undefined;

  return (
    <NenaLokaOnboardingShell
      brandSubtitle={t.brandSubtitle}
      topBadge={t.loginTopBadge}
      footer={t.footer}
      onBack={() => {
        if (window.history.length > 1) window.history.back();
        else void navigate({ to: "/landing" });
      }}
      backAria={t.backBtn}
    >
      <div className="mx-auto w-full max-w-4xl space-y-6 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center sm:text-left">
          <h1 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
            {t.loginTitle}
          </h1>
          <p className="text-base text-[var(--nl-text-secondary)]">
            {t.loginSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <RoleChoiceCard
            icon={
              <GraduationCap
                className="h-7 w-7 text-[var(--nl-primary)]"
                aria-hidden
              />
            }
            title={t.studentTitle}
            subtitle={t.studentSub}
            signInLabel={t.signInBtn}
            signInTo="/login/student"
            signInTestId="login-role-student"
            signInSearch={redirectSearch}
            emphasize
          />
          <RoleChoiceCard
            icon={
              <Users className="h-7 w-7 text-[var(--nl-primary)]" aria-hidden />
            }
            title={t.parentTitle}
            subtitle={t.parentSub}
            signInLabel={t.signInBtn}
            signInTo="/login/parent"
            signInTestId="login-role-parent"
            note={t.parentLoginOnlyNote}
          />
          <RoleChoiceCard
            icon={
              <BookOpen
                className="h-7 w-7 text-[var(--nl-primary)]"
                aria-hidden
              />
            }
            title={t.teacherTitle}
            subtitle={t.teacherSub}
            signInLabel={t.signInBtn}
            signInTo="/login/teacher"
            signInTestId="login-role-teacher"
            signInSearch={redirectSearch}
            note={t.teacherLoginOnlyNote}
          />
        </div>

        <div className="space-y-2 border-t border-[var(--nl-border)] pt-4 text-center text-sm text-[var(--nl-text-secondary)]">
          <p className="text-xs text-[var(--nl-text-muted)]">
            {t.adminSignInPrompt}{" "}
            <Link
              to="/login/admin"
              data-testid="login-role-admin"
              className="font-semibold text-[var(--nl-primary)] hover:underline"
            >
              {t.adminSignInLink}
            </Link>
          </p>
        </div>
      </div>
    </NenaLokaOnboardingShell>
  );
}
