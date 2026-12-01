import { useEffect, useState } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { GraduationCap, Users } from "lucide-react";
import { SipNenaOnboardingShell } from "@/components/layout/sipnena-auth-shell";
import {
  getSavedLanguage,
  saveLanguage,
  type AppLanguage,
} from "@/lib/language";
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
  const search = useSearch({ strict: false }) as { redirect?: string };
  const [selectedLang, setSelectedLang] =
    useState<AppLanguage>(getSavedLanguage);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<AppLanguage>;
      if (customEvent.detail) setSelectedLang(customEvent.detail);
    };
    window.addEventListener("sipnena_language_change", handleSync);
    return () =>
      window.removeEventListener("sipnena_language_change", handleSync);
  }, []);

  const t = ROLE_CHOOSE_STRINGS[selectedLang] || ROLE_CHOOSE_STRINGS.en;
  const isLogin = mode === "login";
  const studentSignInSearch = search.redirect
    ? { redirect: search.redirect }
    : undefined;

  return (
    <SipNenaOnboardingShell
      selectedLang={selectedLang}
      onLanguageChange={(code) => {
        setSelectedLang(code);
        saveLanguage(code);
      }}
      langSwitcherAria={t.langSwitcherAria}
      brandSubtitle={t.brandSubtitle}
      topBadge={isLogin ? t.loginTopBadge : t.topBadge}
      footer={t.footer}
      onBack={() => {
        if (window.history.length > 1) window.history.back();
        else void navigate({ to: "/welcome-language" });
      }}
      backAria={t.backBtn}
    >
      <div className="mx-auto w-full max-w-2xl space-y-6 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center sm:text-left">
          <h1 className="text-2xl font-extrabold text-[var(--sn-text-main)]">
            {isLogin ? t.loginTitle : t.title}
          </h1>
          <p className="text-base text-[var(--sn-text-secondary)]">
            {isLogin ? t.loginSubtitle : t.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <RoleChoiceCard
            icon={
              <GraduationCap
                className="h-7 w-7 text-[var(--sn-primary)]"
                aria-hidden
              />
            }
            title={t.studentTitle}
            subtitle={t.studentSub}
            createLabel={t.createAccountBtn}
            signInLabel={t.signInBtn}
            createTo="/select-grade"
            signInTo="/login/student"
            createTestId="register-role-student"
            signInTestId="login-role-student"
            signInSearch={studentSignInSearch}
            emphasize
          />
          <RoleChoiceCard
            icon={
              <Users className="h-7 w-7 text-[var(--sn-primary)]" aria-hidden />
            }
            title={t.parentTitle}
            subtitle={t.parentSub}
            createLabel={t.createAccountBtn}
            signInLabel={t.signInBtn}
            createTo="/create-account/parent"
            signInTo="/login/parent"
            createTestId="register-role-parent"
            signInTestId="login-role-parent"
          />
        </div>
      </div>
    </SipNenaOnboardingShell>
  );
}
