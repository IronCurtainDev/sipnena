import { GoogleIcon } from "@/components/ui/google-icon";

interface LoginGoogleDividerProps {
  googleLabel: string;
  dividerLabel: string;
  onGoogleClick: () => void;
}

/** Renders the Google sign-in button and email-login divider on the login card. */
export function LoginGoogleDivider({
  googleLabel,
  dividerLabel,
  onGoogleClick,
}: LoginGoogleDividerProps) {
  return (
    <>
      <div className="mt-5">
        <button
          type="button"
          onClick={onGoogleClick}
          className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sn-primary)] focus-visible:ring-offset-2 sm:text-base"
        >
          <GoogleIcon />
          <span>{googleLabel}</span>
        </button>
      </div>

      <div className="relative my-4 flex items-center">
        <div className="flex-1 border-t border-slate-200" />
        <span className="px-3 text-xs font-medium text-slate-500">
          {dividerLabel}
        </span>
        <div className="flex-1 border-t border-slate-200" />
      </div>
    </>
  );
}
