import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { SipNenaOnboardingShell } from "@/components/layout/sipnena-auth-shell";
import {
  ParentGuardianMutationError,
  registerParentGuardianAccount,
} from "@/data/parent-guardian-mutations";
import {
  getSavedLanguage,
  saveLanguage,
  type AppLanguage,
} from "@/lib/language";
import { PARENT_CREATE_STRINGS } from "./parent-create-strings";

export function ParentCreateAccountScreen() {
  const navigate = useNavigate();
  const [selectedLang, setSelectedLang] =
    useState<AppLanguage>(getSavedLanguage);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent<AppLanguage>;
      if (customEvent.detail) setSelectedLang(customEvent.detail);
    };
    window.addEventListener("sipnena_language_change", handleSync);
    return () =>
      window.removeEventListener("sipnena_language_change", handleSync);
  }, []);

  const t = PARENT_CREATE_STRINGS[selectedLang] || PARENT_CREATE_STRINGS.en;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      registerParentGuardianAccount({ name, email, password });
      setOk(true);
      setFeedback(t.successMsg);
      setTimeout(() => {
        void navigate({ to: "/parent" });
      }, 600);
    } catch (err) {
      setFeedback(
        err instanceof ParentGuardianMutationError
          ? err.message
          : t.genericErr,
      );
    }
  };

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
      onBack={() => void navigate({ to: "/create-account" })}
      backAria={t.backBtn}
    >
      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-lg space-y-5 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-sm sm:p-8"
        data-testid="parent-create-form"
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--sn-text-main)]">
            {t.title}
          </h1>
          <p className="text-base text-[var(--sn-text-secondary)]">{t.subtitle}</p>
        </div>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {t.nameLabel}
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-white px-4 text-base outline-none focus:border-[var(--sn-primary)]"
            autoComplete="name"
            required
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {t.emailLabel}
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-white px-4 text-base outline-none focus:border-[var(--sn-primary)]"
            autoComplete="email"
            required
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {t.passwordLabel}
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-white px-4 text-base outline-none focus:border-[var(--sn-primary)]"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>

        <p className="rounded-2xl bg-[var(--sn-olive)]/60 px-4 py-3 text-sm text-[var(--sn-text-secondary)]">
          {t.schoolNote}
        </p>

        {feedback ? (
          <p
            className={`text-sm font-bold ${ok ? "text-emerald-700" : "text-[var(--sn-warning-text,#9A3412)]"}`}
          >
            {feedback}
          </p>
        ) : null}

        <button
          type="submit"
          className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-[var(--sn-primary)] text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)]"
        >
          {t.submitBtn}
        </button>

        <p className="text-center text-sm text-[var(--sn-text-muted)]">
          {t.loginPrompt}{" "}
          <Link
            to="/login/parent"
            className="font-bold text-[var(--sn-primary)] hover:underline"
          >
            {t.loginLink}
          </Link>
        </p>
        <p className="text-center text-sm text-[var(--sn-text-muted)]">
          <Link
            to="/create-account"
            className="font-bold text-[var(--sn-primary)] hover:underline"
          >
            {t.backToRoles}
          </Link>
        </p>
      </form>
    </SipNenaOnboardingShell>
  );
}
