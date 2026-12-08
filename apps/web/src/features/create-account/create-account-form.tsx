import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { Grade } from "@/data/courses";
import { useAction } from "@/hooks/use-action";
import { useAppConfig } from "@/lib/api/config";
import { safeRedirect, searchParam } from "@/lib/auth/redirect";
import { updatePrototypeState } from "@/lib/prototype-state";
import {
  readGoogleAuthError,
  startGoogleAuth,
} from "@/features/login/google-auth";
import { GradeSelector } from "./grade-selector";
import { CREATE_ACCOUNT_CONFIG } from "./strings";
import type { CreateAccountStrings } from "./strings";

interface FormProps {
  t: CreateAccountStrings;
  onLoginClick: () => void;
  formFeedback: { type: "info" | "warning" | "success"; text: string } | null;
  setFormFeedback: (
    fb: { type: "info" | "warning" | "success"; text: string } | null,
  ) => void;
}

export function CreateAccountForm({
  t,
  onLoginClick,
  formFeedback,
  setFormFeedback,
}: FormProps) {
  const action = useAction();
  const config = useAppConfig();
  const [selectedGrade, setSelectedGrade] = useState<number>(
    CREATE_ACCOUNT_CONFIG.defaultGrade,
  );
  const initialError = readGoogleAuthError();
  const feedback =
    formFeedback ??
    (initialError ? { type: "warning" as const, text: initialError } : null);
  const googleUnavailable =
    config.data !== undefined && !config.data.googleEnabled;

  const handleGoogleRegister = () => {
    const grade = selectedGrade as Grade;
    updatePrototypeState((prev) => ({
      ...prev,
      role: "student",
      grade,
    }));
    try {
      localStorage.setItem("nenaloka_student_grade", String(selectedGrade));
    } catch {
      // Ignore storage restrictions
    }
    setFormFeedback({ type: "info", text: t.googleStatusMsg });
    const rawRedirect = searchParam("redirect");
    const explicitRedirect = rawRedirect ? safeRedirect(rawRedirect, "") : "";
    void action.run(async () => {
      try {
        await startGoogleAuth({
          role: "student",
          mode: "register",
          grade,
          next: explicitRedirect || undefined,
          errorPath: "/create-account/student",
        });
      } catch (err: unknown) {
        setFormFeedback({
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
      aria-labelledby="create-account-heading"
      data-testid="student-create-form"
      className="flex flex-col justify-between px-5 py-6 animate-lang-switch sm:px-8 sm:py-8 md:col-span-7 lg:px-10"
    >
      <div className="space-y-5">
        <div className="space-y-1">
          <h1
            id="create-account-heading"
            className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl"
          >
            {t.formTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            {t.formSubtitle}
          </p>
        </div>

        <GradeSelector
          selectedGrade={selectedGrade}
          onSelectGrade={setSelectedGrade}
          gradeLabel={t.gradeLabel}
          olBadge={t.olBadge}
          gradeItem={t.gradeItem}
        />

        <button
          type="button"
          data-testid="google-register-submit"
          disabled={action.pending}
          onClick={handleGoogleRegister}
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
            to enable Google registration.
          </p>
        ) : null}

        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <Lightbulb
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nl-primary)]"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-slate-700">
            {t.parentCalloutDesktop}
          </p>
        </div>

        {feedback ? (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium sm:text-sm ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : feedback.type === "warning"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-[var(--nl-border)] bg-[var(--nl-olive)] text-[var(--nl-text-main)]"
            }`}
          >
            {feedback.text}
          </div>
        ) : null}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-4 text-center">
        <p className="text-xs text-slate-600 sm:text-sm">
          {t.alreadyHaveDesktop}{" "}
          <button
            type="button"
            onClick={onLoginClick}
            className="rounded px-1 py-0.5 font-semibold text-[var(--nl-primary)] hover:underline focus:outline-none"
          >
            {t.logInLink}
          </button>
        </p>
      </div>
    </section>
  );
}
