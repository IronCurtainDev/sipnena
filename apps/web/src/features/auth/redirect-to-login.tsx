import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { safeRedirect, searchParam } from "@/lib/auth/redirect";

/** Legacy register/signup URLs land on the login role chooser. */
export function RedirectToLoginPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const raw = searchParam("redirect");
    const redirect = raw ? safeRedirect(raw, "") : "";
    void navigate({
      to: "/login",
      search: redirect ? { redirect } : undefined,
      replace: true,
    });
  }, [navigate]);

  return (
    <div className="flex min-h-[40vh] items-center justify-center p-6 text-sm text-slate-600">
      Opening sign in…
    </div>
  );
}
