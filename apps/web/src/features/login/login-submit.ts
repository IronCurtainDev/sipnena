import type { NavigateOptions } from "@tanstack/react-router";
import { queryClient } from "@/lib/api/query-client";
import { authClient, checkAuth } from "@/lib/auth/client";
import {
  isPrototypeTeacherEmail,
  syncLocalTeacherPortal,
  tryLocalPortalLogin,
} from "@/lib/portal-local-auth";

type NavigateFn = (opts: NavigateOptions) => unknown;

interface LoginSubmitArgs {
  email: string;
  password: string;
  explicitRedirect: string;
  destination: string;
  callbackURL: string;
  successMessage: string;
  navigate: NavigateFn;
  onStatus: (msg: {
    type: "info" | "warning" | "success";
    text: string;
  }) => void;
}

function go(url: string) {
  window.location.assign(url);
}

export async function runEmailLogin({
  email,
  password,
  explicitRedirect,
  destination,
  callbackURL,
  successMessage,
  navigate,
  onStatus,
}: LoginSubmitArgs): Promise<void> {
  // Prefer Better Auth for the test teacher so AiyoQuiz host works.
  // Fall back to local-only portal login if D1 is not seeded yet.
  const preferAuth = isPrototypeTeacherEmail(email);
  if (!preferAuth) {
    const local = tryLocalPortalLogin(
      email,
      password,
      explicitRedirect || undefined,
    );
    if (local) {
      onStatus({ type: "success", text: successMessage });
      setTimeout(() => go(local.redirectTo), 400);
      return;
    }
  }

  let signInData: { user?: { role?: string | null } } | undefined;
  try {
    signInData = checkAuth(
      await authClient.signIn.email({ email, password, callbackURL }),
    ) as { user?: { role?: string | null } } | undefined;
  } catch (authErr) {
    if (preferAuth) {
      const local = tryLocalPortalLogin(
        email,
        password,
        explicitRedirect || undefined,
      );
      if (local) {
        onStatus({ type: "success", text: successMessage });
        const aiyoRedirect =
          explicitRedirect.startsWith("/aiyoquiz") ||
          explicitRedirect.startsWith("/teacher/aiyoquiz");
        setTimeout(
          () => go(aiyoRedirect ? explicitRedirect : local.redirectTo),
          400,
        );
        return;
      }
    }
    throw authErr;
  }

  if (preferAuth) syncLocalTeacherPortal(email, password);
  queryClient.clear();
  onStatus({ type: "success", text: successMessage });
  setTimeout(() => {
    if (destination && destination !== "/") {
      go(destination);
    } else if (preferAuth || signInData?.user?.role?.includes("teacher")) {
      void navigate({ to: "/teacher" });
    } else {
      void navigate({ to: "/account" });
    }
  }, 500);
}
