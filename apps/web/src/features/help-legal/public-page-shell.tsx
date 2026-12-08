import { brand } from "@/lib/brand";
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { HELP_COPY } from "./strings";

const PUBLIC_COPY = {
  brand: brand.name,
  home: "Home",
  help: "Help & FAQ",
  skip: "Skip to content",
} as const;

interface PublicPageShellProps {
  toast?: string | null;
  children: ReactNode;
}

export function PublicPageShell({ toast, children }: PublicPageShellProps) {
  const copy = HELP_COPY;
  const pub = PUBLIC_COPY;

  return (
    <div className="nenaloka-onboarding flex min-h-svh flex-col bg-[var(--nl-cream)] text-[var(--nl-text-main)] antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[var(--nl-primary)] focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-white"
      >
        {pub.skip}
      </a>

      <header className="sticky top-0 z-30 border-b border-[var(--nl-border)] bg-[var(--nl-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-primary)] text-[var(--nl-cream)]">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-lg font-black leading-tight text-[var(--nl-text-main)]">
                {pub.brand}
              </span>
              <span className="hidden truncate text-xs font-semibold text-[var(--nl-text-muted)] sm:block">
                {copy.platformBadge}
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/"
              className="rounded-xl border border-[var(--nl-border)] bg-white px-3 py-2 text-xs font-bold text-[var(--nl-text-main)]"
            >
              {pub.home}
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-4xl flex-1 space-y-5 px-4 py-8 sm:px-6"
      >
        {children}
      </main>

      <footer className="border-t border-[var(--nl-border)] bg-[var(--nl-surface)]">
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-5 text-xs font-semibold text-[var(--nl-text-muted)] sm:px-6">
          <Link
            to="/help"
            className="hover:text-[var(--nl-primary)] hover:underline"
          >
            {pub.help}
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/terms"
            className="hover:text-[var(--nl-primary)] hover:underline"
          >
            {copy.tabTerms}
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/privacy"
            className="hover:text-[var(--nl-primary)] hover:underline"
          >
            {copy.tabPrivacy}
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/"
            className="hover:text-[var(--nl-primary)] hover:underline"
          >
            {pub.home}
          </Link>
        </div>
      </footer>

      {toast ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm rounded-xl bg-[var(--nl-primary)] px-4 py-3 text-center text-sm font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
