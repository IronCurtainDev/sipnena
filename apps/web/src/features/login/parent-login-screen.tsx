import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useAction } from "@/hooks/use-action";
import { useAppConfig } from "@/lib/api/config";
import { readGoogleAuthError, startGoogleAuth } from "./google-auth";
import { PARENT_LOGIN_STRINGS } from "./parent-login-strings";

export function ParentLoginScreen() {
  const navigate = useNavigate();
  const action = useAction();
  const config = useAppConfig();
  const [feedback, setFeedback] = useState<string | null>(() =>
    readGoogleAuthError(),
  );
  const [ok, setOk] = useState(false);

  const t = PARENT_LOGIN_STRINGS;
  const googleUnavailable =
    config.data !== undefined && !config.data.googleEnabled;

  const handleGoogle = () => {
    setFeedback(t.successMsg);
    setOk(true);
    void action.run(async () => {
      try {
        await startGoogleAuth({
          role: "parent",
          mode: "login",
          errorPath: "/login/parent",
        });
      } catch (err: unknown) {
        setOk(false);
        setFeedback(err instanceof Error ? err.message : t.genericErr);
      }
    });
  };

  return (
    <NenaLokaOnboardingShell
      brandSubtitle={t.brandSubtitle}
      topBadge={t.topBadge}
      footer={t.footer}
      onBack={() => void navigate({ to: "/login" })}
      backAria={t.backBtn}
    >
      <div
        className="mx-auto w-full max-w-lg space-y-5 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-sm sm:p-8"
        data-testid="parent-login-form"
      >
        <div className="space-y-1">
          <h1
            data-testid="login-heading"
            className="text-2xl font-extrabold text-[var(--nl-text-main)]"
          >
            {t.title}
          </h1>
          <p className="text-base text-[var(--nl-text-secondary)]">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          data-testid="google-login-submit"
          disabled={action.pending}
          onClick={handleGoogle}
          className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-900 shadow-xs transition-colors hover:border-[var(--nl-primary)] hover:bg-slate-50 disabled:opacity-50 sm:text-base"
        >
          <GoogleIcon />
          <span>{t.submitBtn}</span>
        </button>

        {googleUnavailable ? (
          <p
            role="note"
            className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
          >
            Google sign-in is not configured on this server yet. Configure{" "}
            <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code>{" "}
            to enable Google authentication.
          </p>
        ) : null}

        <p className="rounded-2xl bg-[var(--nl-olive)]/60 px-4 py-3 text-sm text-[var(--nl-text-secondary)]">
          {t.hint}
        </p>

        {feedback ? (
          <p
            className={`text-sm font-bold ${ok ? "text-emerald-700" : "text-[var(--nl-warning-text,#9A3412)]"}`}
            role="alert"
          >
            {feedback}
          </p>
        ) : null}

        <p className="text-center text-sm text-[var(--nl-text-muted)]">
          {t.createPrompt}{" "}
          <Link
            to="/create-account/parent"
            className="font-bold text-[var(--nl-primary)] hover:underline"
          >
            {t.createLink}
          </Link>
        </p>
      </div>
    </NenaLokaOnboardingShell>
  );
}
