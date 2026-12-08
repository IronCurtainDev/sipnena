import { redirect, type ParsedLocation } from "@tanstack/react-router";
import { adminAreaPermissions } from "@/features/access/use-access";
import { getMyAccess } from "@/features/access/api";
import { requireLmsEnabled } from "@/lib/api/lms-enabled";
import { authClient } from "./client";
import { hasRole } from "./roles";
import { safeRedirect } from "./redirect";

type SessionLocation = { location: ParsedLocation };

async function loadSession() {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Unable to check your session.");
  return data;
}

/** Signed-in admins stay in `/admin/*`; unsigned visitors are left alone. */
export async function rejectAdminPortalAccess() {
  await requireLmsEnabled();
  const data = await loadSession();
  if (data && hasRole(data.user.role, "admin")) {
    throw redirect({ to: "/admin", replace: true });
  }
}

export async function requireSession({ location }: SessionLocation) {
  await requireLmsEnabled();
  const data = await loadSession();
  if (!data)
    throw redirect({
      to: "/login",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
}

export async function requireAdminSession({ location }: SessionLocation) {
  await requireLmsEnabled();
  const data = await loadSession();
  if (!data) {
    throw redirect({
      to: "/login/admin",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
  if (hasRole(data.user.role, "admin")) return;
  const access = await getMyAccess();
  const granted = new Set(access.permissions);
  if (!adminAreaPermissions.some((permission) => granted.has(permission))) {
    throw redirect({
      to: "/login/admin",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
}

export async function requireTeacherSession({ location }: SessionLocation) {
  await requireLmsEnabled();
  const data = await loadSession();
  if (!data) {
    throw redirect({
      to: "/login/teacher",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
  if (hasRole(data.user.role, "admin")) {
    throw redirect({ to: "/admin", replace: true });
  }
  if (!hasRole(data.user.role, "teacher")) {
    throw redirect({ to: "/login/teacher", replace: true });
  }
}

export async function requireStudentSession({ location }: SessionLocation) {
  await requireLmsEnabled();
  const data = await loadSession();
  if (!data) {
    throw redirect({
      to: "/login/student",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
  if (hasRole(data.user.role, "admin")) {
    throw redirect({ to: "/admin", replace: true });
  }
  if (!hasRole(data.user.role, "student", "user")) {
    throw redirect({ to: "/login/student", replace: true });
  }
}

export async function requireParentSession({ location }: SessionLocation) {
  await requireLmsEnabled();
  const data = await loadSession();
  if (!data) {
    throw redirect({
      to: "/login/parent",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
  if (hasRole(data.user.role, "admin")) {
    throw redirect({ to: "/admin", replace: true });
  }
  if (!hasRole(data.user.role, "parent")) {
    throw redirect({ to: "/login/parent", replace: true });
  }
}
