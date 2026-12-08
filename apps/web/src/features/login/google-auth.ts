import { authClient, checkAuth } from "@/lib/auth/client";
import { safeRedirect, searchParam } from "@/lib/auth/redirect";

export type GoogleAuthRole = "student" | "parent" | "teacher";
export type GoogleAuthMode = "login" | "register";

export interface StartGoogleAuthInput {
  role: GoogleAuthRole;
  mode: GoogleAuthMode;
  grade?: number;
  next?: string;
  errorPath: string;
}

export function buildGoogleCallbackUrl(
  input: Omit<StartGoogleAuthInput, "errorPath">,
): string {
  const params = new URLSearchParams({
    role: input.role,
    mode: input.mode,
  });
  if (
    typeof input.grade === "number" &&
    input.grade >= 6 &&
    input.grade <= 11
  ) {
    params.set("grade", String(input.grade));
  }
  const safeNext = input.next ? safeRedirect(input.next, "") : "";
  if (safeNext && safeNext !== "/" && safeNext !== "/account") {
    params.set("next", safeNext);
  }
  return `${window.location.origin}/login/google-complete?${params.toString()}`;
}

export async function startGoogleAuth(
  input: StartGoogleAuthInput,
): Promise<void> {
  const callbackURL = buildGoogleCallbackUrl(input);
  const errorCallbackURL = `${window.location.origin}${input.errorPath}?error=google`;
  checkAuth(
    await authClient.signIn.social({
      provider: "google",
      callbackURL,
      errorCallbackURL,
    }),
  );
}

export function readGoogleAuthError(): string | null {
  const code = searchParam("error");
  if (!code) return null;
  const email = searchParam("email");
  if (code === "teacher_not_registered") {
    return email
      ? `No active teacher account is registered for ${email}. Ask your school administrator to register this Google email in Admin first.`
      : "No active teacher account is registered for this Google email. Ask your school administrator to add it in Admin first.";
  }
  if (code === "teacher_disabled") {
    return email
      ? `The teacher account for ${email} is currently disabled. Contact your school administrator.`
      : "This teacher account is currently disabled. Contact your school administrator.";
  }
  if (code === "parent_not_registered") {
    return email
      ? `No parent account is registered for ${email}. Ask your school administrator to register this Google email in Admin first.`
      : "No parent account is registered for this Google email. Ask your school administrator to add it in Admin first.";
  }
  if (code === "no_session") {
    return "Google sign-in did not complete. Please try again.";
  }
  return "Google sign-in could not be completed. Please try again.";
}
