import type { DemoRole } from "@/lib/prototype-state";

/**
 * Classifies an internal route by which user role portal owns it.
 * Shared auth/legal paths return "shared" so any role may sign in or out.
 * Unprefixed legacy paths return "other" so every role portal enforces its own prefix.
 */
export function classifyPortalRoute(
  rawPath: string,
): DemoRole | "shared" | "other" {
  const path = rawPath.split("?")[0]?.split("#")[0] ?? rawPath;
  if (
    path === "/" ||
    path.startsWith("/login") ||
    path === "/signup" ||
    path.startsWith("/create-account") ||
    path === "/forgot-password" ||
    path === "/reset-password" ||
    path === "/verify-email" ||
    path === "/terms" ||
    path === "/privacy" ||
    path.startsWith("/api/")
  ) {
    return "shared";
  }
  if (path === "/student" || path.startsWith("/student/")) {
    return "student";
  }
  if (
    path === "/teacher" ||
    path.startsWith("/teacher/") ||
    path.startsWith("/aiyoquiz/studio") ||
    path.startsWith("/aiyoquiz/host")
  ) {
    return "teacher";
  }
  if (path === "/parent" || path.startsWith("/parent/")) {
    return "parent";
  }
  if (path === "/admin" || path.startsWith("/admin/")) {
    return "admin";
  }
  return "other";
}

/**
 * Strict portal isolation rule: a portal may only link to its own role routes
 * (`/student/*`, `/parent/*`, `/teacher/*`, `/admin/*`) or shared auth/legal pages —
 * never to another user role's portal or unprefixed legacy routes.
 */
export function isLinkAllowedInPortal(
  portalRole: DemoRole,
  targetPath: string,
): boolean {
  if (!targetPath.startsWith("/")) return true;
  const owner = classifyPortalRoute(targetPath);
  return owner === "shared" || owner === portalRole;
}
