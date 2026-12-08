import { Link, useNavigate } from "@tanstack/react-router";
import { BookOpen, GraduationCap, Users } from "lucide-react";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { safeRedirect, searchParam } from "@/lib/auth/redirect";
import { RoleChoiceCard } from "./role-choice-card";
import {
  ROLE_CHOOSE_STRINGS,
  type RoleChooseMode,
} from "./role-choose-strings";

interface Props {
  mode?: RoleChooseMode;
}

export function CreateAccountRoleChooseScreen({ mode = "register" }: Props) {
  const navigate = useNavigate();
  const rawRedirect = searchParam("redirect");
  const redirect = rawRedirect ? safeRedirect(rawRedirect, "") : "";

  const t = ROLE_CHOOSE_STRINGS;
  const isLogin = mode === "login";
  const redirectSearch = redirect ? { redirect } : undefined;

  return (
    <NenaLokaOnboardingShell
      brandSubtitle={t.brandSubtitle}
      topBadge={isLogin ? t.loginTopBadge : t.topBadge}
      footer={t.footer}
      onBack={() => {
        if (window.history.length > 1) window.history.back();
        else void navigate({ to: "/create-account" });
      }}
      backAria={t.backBtn}
    >
      <div
        className={`mx-auto w-full space-y-6 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-sm sm:p-8 ${
          isLogin ? "max-w-4xl" : "max-w-2xl"
        }`}
      >
        <div className="space-y-2 text-center sm:text-left">
          <h1 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
            {isLogin ? t.loginTitle : t.title}
          </h1>
          <p className="text-base text-[var(--nl-text-secondary)]">
            {isLogin ? t.loginSubtitle : t.subtitle}
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-4 ${
            isLogin ? "md:grid-cols-3" : "sm:grid-cols-2"
          }`}
        >
          <RoleChoiceCard
            icon={
              <GraduationCap
                className="h-7 w-7 text-[var(--nl-primary)]"
                aria-hidden
              />
            }
            title={t.studentTitle}
            subtitle={t.studentSub}
            createLabel={isLogin ? undefined : t.createAccountBtn}
            signInLabel={t.signInBtn}
            createTo={isLogin ? undefined : "/create-account/student"}
            signInTo="/login/student"
            createTestId={isLogin ? undefined : "register-role-student"}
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
            createLabel={isLogin ? undefined : t.createAccountBtn}
            signInLabel={t.signInBtn}
            createTo={isLogin ? undefined : "/create-account/parent"}
            signInTo="/login/parent"
            createTestId={isLogin ? undefined : "register-role-parent"}
            signInTestId="login-role-parent"
          />
          {isLogin ? (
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
          ) : null}
        </div>

        <div className="space-y-2 border-t border-[var(--nl-border)] pt-4 text-center text-sm text-[var(--nl-text-secondary)]">
          {isLogin ? (
            <>
              <p>
                {t.noAccountPrompt}{" "}
                <Link
                  to="/create-account"
                  data-testid="login-to-create-account"
                  className="font-bold text-[var(--nl-primary)] hover:underline"
                >
                  {t.createStudentOrParentLink}
                </Link>
              </p>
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
            </>
          ) : (
            <p>
              {t.teacherRegisterPrompt}{" "}
              <Link
                to="/login/teacher"
                data-testid="create-account-teacher-login"
                className="font-bold text-[var(--nl-primary)] hover:underline"
              >
                {t.teacherSignInLink}
              </Link>{" "}
              <span className="text-[var(--nl-text-muted)]">
                ({t.teacherRegisterNote})
              </span>
            </p>
          )}
        </div>
      </div>
    </NenaLokaOnboardingShell>
  );
}
