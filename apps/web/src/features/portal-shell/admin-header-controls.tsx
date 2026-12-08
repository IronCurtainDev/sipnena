import { useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { queryClient } from "@/lib/api/query-client";
import { authClient } from "@/lib/auth/client";

export function AdminHeaderControls() {
  const navigate = useNavigate();
  const session = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const user = session.data?.user;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      queryClient.clear();
      await navigate({ to: "/login/admin", replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  if (!user) return null;

  return (
    <div className="flex items-center gap-2">
      <div className="hidden text-right sm:block">
        <p className="max-w-44 truncate text-xs font-extrabold text-[var(--nl-text-main)]">
          {user.name}
        </p>
        <p className="max-w-44 truncate text-xs text-[var(--nl-text-muted)]">
          {user.email}
        </p>
      </div>
      <button
        type="button"
        onClick={() => void handleSignOut()}
        disabled={signingOut}
        data-testid="admin-sign-out"
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] px-3 text-xs font-bold text-[var(--nl-text-main)] hover:bg-slate-200/70 disabled:opacity-50"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{signingOut ? "Signing out…" : "Sign out"}</span>
      </button>
    </div>
  );
}
