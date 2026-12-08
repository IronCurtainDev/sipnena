import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useAction } from "@/hooks/use-action";
import { useAppConfig } from "@/lib/api/config";
import {
  readGoogleAuthError,
  startGoogleAuth,
} from "@/features/login/google-auth";
import { PARENT_CREATE_STRINGS } from "./parent-create-strings";

export function ParentCreateAccountScreen() {
  const navigate = useNavigate();
  const action = useAction();
  const config = useAppConfig();
  const [feedback, setFeedback] = useState<string | null>(() =>
    readGoogleAuthError(),
  );
  const [ok, setOk] = useState(false);

  const t = PARENT_CREATE_STRINGS;
  const googleUnavailable =
    config.data !== undefined && !config.data.googleEnabled;

  const handleGoogleRegister = () => {
    setFeedback(t.successMsg);
    setOk(true);
    void action.run(async () => {
      try {
        await startGoogleAuth({
          role: "parent",
          mode: "register",
          errorPath: "/create-account/parent",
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
      onBack={() => void navigate({ to: "/create-account" })}
      backAria={t.backBtn}
    >
      <div
        className="mx-auto w-full max-w-lg space-y-5 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-sm sm:p-8"
        data-testid="parent-create-form"
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
            {t.title}
          </h1>
          <p className="text-base text-[var(--nl-text-secondary)]">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          data-testid="google-register-submit"
          disabled={action.pending}
          onClick={handleGoogleRegister}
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
            to enable Google registration.
          </p>
        ) : null}

        <p className="rounded-2xl bg-[var(--nl-olive)]/60 px-4 py-3 text-sm text-[var(--nl-text-secondary)]">
          {t.schoolNote}
        </p>

        {feedback ? (
          <p
            role="alert"
            className={`text-sm font-bold ${ok ? "text-emerald-700" : "text-[var(--nl-warning-text,#9A3412)]"}`}
          >
            {feedback}
          </p>
        ) : null}

        <p className="text-center text-sm text-[var(--nl-text-muted)]">
          {t.loginPrompt}{" "}
          <Link
            to="/login/parent"
            className="font-bold text-[var(--nl-primary)] hover:underline"
          >
            {t.loginLink}
          </Link>
        </p>
        <p className="text-center text-sm text-[var(--nl-text-muted)]">
          <Link
            to="/create-account"
            className="font-bold text-[var(--nl-primary)] hover:underline"
          >
            {t.backToRoles}
          </Link>
        </p>
      </div>
    </NenaLokaOnboardingShell>
  );
}
