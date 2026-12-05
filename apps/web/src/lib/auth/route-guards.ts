import { redirect, type ParsedLocation } from "@tanstack/react-router";
import { adminAreaPermissions } from "@/features/access/use-access";
import { getMyAccess } from "@/features/access/api";
import { authClient } from "./client";
import { hasRole } from "./roles";
import { safeRedirect } from "./redirect";

export async function requireSession({
  location,
}: {
  location: ParsedLocation;
}) {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Unable to check your session.");
  if (!data)
    throw redirect({
      to: "/login",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
}

export async function requireAdminSession({
  location,
}: {
  location: ParsedLocation;
}) {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Unable to check your session.");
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

export async function requireTeacherSession({
  location,
}: {
  location: ParsedLocation;
}) {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Unable to check your session.");
  if (!data) {
    throw redirect({
      to: "/login/teacher",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
  if (!hasRole(data.user.role, "teacher", "admin")) {
    throw redirect({ to: "/login/teacher", replace: true });
  }
}

export async function requireStudentSession({
  location,
}: {
  location: ParsedLocation;
}) {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Unable to check your session.");
  if (!data) {
    throw redirect({
      to: "/login/student",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
  if (!hasRole(data.user.role, "student", "user", "admin")) {
    throw redirect({ to: "/login/student", replace: true });
  }
}

export async function requireParentSession({
  location,
}: {
  location: ParsedLocation;
}) {
  const { data, error } = await authClient.getSession();
  if (error) throw new Error(error.message ?? "Unable to check your session.");
  if (!data) {
    throw redirect({
      to: "/login/parent",
      search: { redirect: safeRedirect(location.href) },
      replace: true,
    });
  }
  if (!hasRole(data.user.role, "parent", "admin")) {
    throw redirect({ to: "/login/parent", replace: true });
  }
}
