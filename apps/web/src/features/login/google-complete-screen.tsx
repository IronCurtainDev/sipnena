import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertCircle, Loader2 } from "lucide-react";
import { NenaLokaOnboardingShell } from "@/components/layout/nenaloka-auth-shell";
import {
  logoutStudent,
  logoutTeacher,
  syncGoogleStudentAccount,
  type Grade,
} from "@/data/courses";
import {
  getStudentMe,
  updateStudentMe,
} from "@/features/student/api-student-me";
import { syncLocalStudentProfile } from "@/features/student/sync-local-student-profile";
import { getTeacherMe } from "@/features/teacher/api-teacher-me";
import { syncGoogleParentGuardianAccount } from "@/data/parent-guardian-google";
import { queryClient } from "@/lib/api/query-client";
import { authClient } from "@/lib/auth/client";
import { safeRedirect, searchParam } from "@/lib/auth/redirect";
import { hasRole } from "@/lib/auth/roles";
import { brand } from "@/lib/brand";
import { updatePrototypeState } from "@/lib/prototype-state";
import type { GoogleAuthMode, GoogleAuthRole } from "./google-auth";

function parseRole(raw: string | undefined): GoogleAuthRole {
  if (raw === "teacher" || raw === "parent" || raw === "student") return raw;
  return "student";
}

function parseMode(raw: string | undefined): GoogleAuthMode {
  return raw === "register" ? "register" : "login";
}

function parseGrade(raw: string | undefined): Grade | undefined {
  const n = Number(raw);
  if (n >= 6 && n <= 11 && Number.isInteger(n)) return n as Grade;
  return undefined;
}

export function GoogleCompleteScreen() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function complete() {
      const role = parseRole(searchParam("role"));
      const mode = parseMode(searchParam("mode"));
      const grade = parseGrade(searchParam("grade"));
      const next = safeRedirect(searchParam("next"), "");

      const { data, error } = await authClient.getSession();
      if (!active) return;
      if (error || !data?.user?.email) {
        const loginPath =
          role === "teacher"
            ? "/login/teacher"
            : role === "parent"
              ? "/login/parent"
              : "/login/student";
        window.location.replace(`${loginPath}?error=no_session`);
        return;
      }

      const user = data.user;
      queryClient.clear();

      if (role === "teacher") {
        if (!hasRole(user.role, "teacher")) {
          await authClient.signOut().catch(() => undefined);
          if (!active) return;
          window.location.replace(
            `/login/teacher?error=teacher_not_registered&email=${encodeURIComponent(user.email)}`,
          );
          return;
        }
        try {
          const profile = await getTeacherMe();
          if (profile.status === "disabled") {
            await authClient.signOut().catch(() => undefined);
            if (!active) return;
            window.location.replace(
              `/login/teacher?error=teacher_disabled&email=${encodeURIComponent(user.email)}`,
            );
            return;
          }
        } catch {
          await authClient.signOut().catch(() => undefined);
          if (!active) return;
          window.location.replace(
            `/login/teacher?error=teacher_not_registered&email=${encodeURIComponent(user.email)}`,
          );
          return;
        }
        logoutStudent();
        updatePrototypeState((prev) => ({ ...prev, role: "teacher" }));
        const teacherDest =
          next.startsWith("/teacher") || next.startsWith("/aiyoquiz")
            ? next
            : "/teacher";
        window.location.replace(teacherDest);
        return;
      }

      if (role === "parent") {
        syncGoogleParentGuardianAccount({ name: user.name, email: user.email });
        const parentDest = next.startsWith("/parent") ? next : "/parent";
        window.location.replace(parentDest);
        return;
      }

      syncGoogleStudentAccount({
        name: user.name,
        email: user.email,
        grade,
      });
      logoutTeacher();
      let profile = await getStudentMe();
      if (grade !== undefined && profile.grade !== grade) {
        profile = await updateStudentMe({ grade });
      }
      syncLocalStudentProfile({
        role: "student",
        grade: profile.grade,
        medium: profile.medium,
      });
      const studentDest =
        next && next !== "/" && next !== "/account"
          ? next
          : mode === "register"
            ? "/select-medium"
            : "/student";
      window.location.replace(studentDest);
    }

    complete().catch((err: unknown) => {
      if (!active) return;
      setErrorMessage(
        err instanceof Error ? err.message : "Could not finish Google sign-in.",
      );
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <NenaLokaOnboardingShell
      brandSubtitle={brand.name}
      topBadge="Google sign-in"
      footer="Completing your sign-in"
    >
      <div
        data-testid="google-complete-card"
        className="mx-auto w-full max-w-md space-y-4 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center shadow-sm"
      >
        {errorMessage ? (
          <>
            <AlertCircle
              className="mx-auto h-9 w-9 text-amber-600"
              aria-hidden
            />
            <h1 className="text-xl font-extrabold text-[var(--nl-text-main)]">
              Could not complete sign-in
            </h1>
            <p className="text-sm text-[var(--nl-text-secondary)]">
              {errorMessage}
            </p>
            <Link
              to="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--nl-primary-hover)]"
            >
              Back to Sign in
            </Link>
          </>
        ) : (
          <>
            <Loader2
              className="mx-auto h-9 w-9 animate-spin text-[var(--nl-primary)]"
              aria-hidden
            />
            <h1 className="text-xl font-extrabold text-[var(--nl-text-main)]">
              Finishing Google sign-in…
            </h1>
            <p className="text-sm text-[var(--nl-text-secondary)]">
              Checking your account and opening your portal.
            </p>
          </>
        )}
      </div>
    </NenaLokaOnboardingShell>
  );
}
