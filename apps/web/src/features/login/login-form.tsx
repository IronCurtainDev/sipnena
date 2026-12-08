import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useAction } from "@/hooks/use-action";
import { useAppConfig } from "@/lib/api/config";
import { safeRedirect, searchParam } from "@/lib/auth/redirect";
import { readGoogleAuthError, startGoogleAuth } from "./google-auth";
import type { LoginStrings } from "./strings";

interface Props {
  t: LoginStrings;
  role?: "student" | "teacher";
  onOtherRoleClick?: () => void;
}

export function LoginForm({
  t,
  role = "student",
  onOtherRoleClick,
}: Props) {
  const action = useAction();
  const config = useAppConfig();
  const [statusMsg, setStatusMsg] = useState<{
    type: "info" | "warning" | "success";
    text: string;
  } | null>(() => {
    const initialError = readGoogleAuthError();
    return initialError ? { type: "warning", text: initialError } : null;
  });

  const rawRedirect = searchParam("redirect");
  const explicitRedirect = rawRedirect ? safeRedirect(rawRedirect, "") : "";
  const googleUnavailable =
    config.data !== undefined && !config.data.googleEnabled;

  const handleGoogle = () => {
    setStatusMsg({ type: "info", text: t.googleStatusMsg });
    void action.run(async () => {
      try {
        await startGoogleAuth({
          role,
          mode: "login",
          next: explicitRedirect || undefined,
          errorPath: role === "teacher" ? "/login/teacher" : "/login/student",
        });
      } catch (err: unknown) {
        setStatusMsg({
          type: "warning",
          text:
            err instanceof Error
              ? err.message
              : "Google sign-in is not available right now.",
        });
      }
    });
  };

  return (
    <section
      aria-labelledby="login-heading"
      data-testid={
        role === "teacher" ? "teacher-login-form" : "nenaloka-login-form"
      }
      className="flex flex-col justify-between px-5 py-6 animate-lang-switch sm:px-8 sm:py-8 md:col-span-7 lg:px-10"
    >
      <div className="space-y-5">
        <div className="space-y-1">
          <h1
            id="login-heading"
            data-testid="login-heading"
            className="text-[26px] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl"
          >
            {t.formTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            {t.formSubtitle}
          </p>
        </div>

        <button
          type="button"
          data-testid="google-login-submit"
          disabled={action.pending}
          onClick={handleGoogle}
          className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-900 shadow-xs transition-colors hover:border-[var(--nl-primary)] hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)] focus-visible:ring-offset-2 disabled:opacity-50 sm:text-base"
        >
          <GoogleIcon />
          <span>{t.googleBtn}</span>
        </button>

        {googleUnavailable ? (
          <p
            role="note"
            className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
          >
            Google sign-in is not configured on this server yet. Configure{" "}
            <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code>{" "}
            to enable Google authentication.
          </p>
        ) : null}

        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-olive)]/60 p-3.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nl-primary)]" />
          <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            {t.safetyBannerText}
          </p>
        </div>

        {statusMsg ? (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium sm:text-sm ${
              statusMsg.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : statusMsg.type === "warning"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-[var(--nl-border)] bg-[var(--nl-olive)] text-[var(--nl-text-main)]"
            }`}
          >
            {statusMsg.text}
          </div>
        ) : null}
      </div>

      {role === "teacher" && onOtherRoleClick ? (
        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <p className="text-xs text-slate-600 sm:text-sm">
            {t.noAccountPrompt}{" "}
            <button
              type="button"
              onClick={onOtherRoleClick}
              className="rounded px-1 py-0.5 font-semibold text-[var(--nl-primary)] hover:underline focus:outline-none"
            >
              {t.createAccountLink}
            </button>
          </p>
        </div>
      ) : null}
    </section>
  );
}
