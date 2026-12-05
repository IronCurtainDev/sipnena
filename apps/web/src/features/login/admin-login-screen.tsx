import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { SipNenaOnboardingShell } from "@/components/layout/sipnena-auth-shell";
import { getMyAccess } from "@/features/access/api";
import { adminAreaPermissions } from "@/features/access/use-access";
import { useAction } from "@/hooks/use-action";
import { queryClient } from "@/lib/api/query-client";
import { authClient, checkAuth } from "@/lib/auth/client";
import { hasRole } from "@/lib/auth/roles";
import { safeRedirect, searchParam } from "@/lib/auth/redirect";
import { brand } from "@/lib/brand";

export function AdminLoginScreen() {
  const navigate = useNavigate();
  const action = useAction();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const destination = safeRedirect(searchParam("redirect"), "/admin");
  const callbackURL = `${window.location.origin}${destination}`;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || !password) {
      setErrorMsg("Enter your admin email and password.");
      return;
    }
    void action.run(async () => {
      try {
        checkAuth(
          await authClient.signIn.email({
            email: email.trim(),
            password,
            callbackURL,
          }),
        );
        const { data: session } = await authClient.getSession();
        const isAdmin = hasRole(session?.user.role, "admin");
        if (!isAdmin) {
          const access = await getMyAccess();
          const granted = new Set(access.permissions);
          if (
            !adminAreaPermissions.some((permission) => granted.has(permission))
          ) {
            await authClient.signOut();
            queryClient.clear();
            setErrorMsg("This account is not an administrator.");
            return;
          }
        }
        queryClient.clear();
        window.location.assign(destination);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "Could not sign in.");
      }
    });
  };

  return (
    <SipNenaOnboardingShell
      brandSubtitle={brand.name}
      topBadge="School Admin Sign in"
      footer="Students, parents, and teachers sign in with Google."
      onBack={() => void navigate({ to: "/login" })}
      backAria="Back"
    >
      <form
        onSubmit={handleSubmit}
        data-testid="admin-login-form"
        className="mx-auto w-full max-w-lg space-y-5 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-1">
          <h1
            data-testid="login-heading"
            className="text-2xl font-extrabold text-[var(--sn-text-main)]"
          >
            Admin sign in
          </h1>
          <p className="text-sm text-[var(--sn-text-secondary)]">
            Sign in with your administrator email and password to manage
            teachers, roles, and parent links.
          </p>
        </div>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            Admin email
          </span>
          <input
            type="email"
            data-testid="login-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            required
            placeholder="admin@school.edu"
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-base text-[var(--sn-text-main)] caret-[var(--sn-text-main)] placeholder:text-[var(--sn-text-muted)] outline-none transition-[border-color,box-shadow] focus:border-[var(--sn-primary)] focus:shadow-[0_0_0_3px_rgb(1_71_46_/0.12)]"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            Password
          </span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              data-testid="login-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] pl-4 pr-11 text-base text-[var(--sn-text-main)] caret-[var(--sn-text-main)] placeholder:text-[var(--sn-text-muted)] outline-none transition-[border-color,box-shadow] focus:border-[var(--sn-primary)] focus:shadow-[0_0_0_3px_rgb(1_71_46_/0.12)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-[var(--sn-text-secondary)] hover:bg-[var(--sn-olive)] hover:text-[var(--sn-text-main)]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </label>

        <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-olive)]/60 p-3 text-xs text-[var(--sn-text-secondary)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--sn-primary)]" />
          <span>
            Teachers register in Admin and sign in with Google using the exact
            registered email.
          </span>
        </div>

        {errorMsg ? (
          <p role="alert" className="text-sm font-bold text-amber-800">
            {errorMsg}
          </p>
        ) : null}

        <button
          type="submit"
          data-testid="login-submit"
          disabled={action.pending}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--sn-primary)] text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)] disabled:opacity-50"
        >
          <span>Sign in</span>
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>

        <p className="text-center text-sm text-[var(--sn-text-muted)]">
          Not an admin?{" "}
          <Link
            to="/login"
            className="font-bold text-[var(--sn-primary)] hover:underline"
          >
            Back to Google sign in
          </Link>
        </p>
      </form>
    </SipNenaOnboardingShell>
  );
}
