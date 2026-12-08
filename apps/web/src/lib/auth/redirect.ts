export function safeRedirect(value: unknown, fallback = "/account"): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    Array.from(value).some((character) => character.charCodeAt(0) <= 32)
  )
    return fallback;
  try {
    const url = new URL(value, window.location.origin);
    if (
      url.origin !== window.location.origin ||
      url.pathname === "/api" ||
      url.pathname.startsWith("/api/")
    )
      return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

/** Admin login may only return to `/admin` or `/admin/*`. */
export function safeAdminRedirect(value: unknown, fallback = "/admin"): string {
  const path = safeRedirect(value, fallback);
  try {
    const { pathname } = new URL(path, window.location.origin);
    if (pathname === "/admin" || pathname.startsWith("/admin/")) return path;
  } catch {
    return fallback;
  }
  return fallback;
}

export function searchParam(name: string): string {
  return new URLSearchParams(window.location.search).get(name) ?? "";
}
