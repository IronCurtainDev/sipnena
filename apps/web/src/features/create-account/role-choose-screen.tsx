import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { GraduationCap, Users } from "lucide-react";
import { SipNenaOnboardingShell } from "@/components/layout/sipnena-auth-shell";
import {
  getSavedLanguage,
  saveLanguage,
  type AppLanguage,
} from "@/lib/language";
import { ROLE_CHOOSE_STRINGS } from "./role-choose-strings";

export function CreateAccountRoleChooseScreen() {
  const navigate = useNavigate();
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

  return (
    <SipNenaOnboardingShell
      selectedLang={selectedLang}
      onLanguageChange={(code) => {
        setSelectedLang(code);
        saveLanguage(code);
      }}
      langSwitcherAria={t.langSwitcherAria}
      brandSubtitle={t.brandSubtitle}
      topBadge={t.topBadge}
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
            {t.title}
          </h1>
          <p className="text-base text-[var(--sn-text-secondary)]">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            to="/create-account/student"
            data-testid="register-role-student"
            className="flex min-h-28 flex-col justify-center gap-2 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-olive)]/50 p-5 text-left transition hover:border-[var(--sn-primary)] hover:shadow-md"
          >
            <GraduationCap
              className="h-7 w-7 text-[var(--sn-primary)]"
              aria-hidden
            />
            <span className="text-lg font-extrabold text-[var(--sn-text-main)]">
              {t.studentTitle}
            </span>
            <span className="text-sm text-[var(--sn-text-secondary)]">
              {t.studentSub}
            </span>
          </Link>
          <Link
            to="/create-account/parent"
            data-testid="register-role-parent"
            className="flex min-h-28 flex-col justify-center gap-2 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 text-left transition hover:border-[var(--sn-primary)] hover:shadow-md"
          >
            <Users className="h-7 w-7 text-[var(--sn-primary)]" aria-hidden />
            <span className="text-lg font-extrabold text-[var(--sn-text-main)]">
              {t.parentTitle}
            </span>
            <span className="text-sm text-[var(--sn-text-secondary)]">
              {t.parentSub}
            </span>
          </Link>
        </div>

        <p className="text-center text-sm text-[var(--sn-text-muted)]">
          {t.loginPrompt}{" "}
          <Link
            to="/login"
            className="font-bold text-[var(--sn-primary)] hover:underline"
          >
            {t.loginLink}
          </Link>
        </p>
      </div>
    </SipNenaOnboardingShell>
  );
}
