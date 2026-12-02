import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { CompactLanguageSwitcher } from "@/components/app/compact-language-switcher";
import type { AppLanguage } from "@/lib/language";
import { HELP_COPY } from "./strings";

const PUBLIC_COPY: Record<
  AppLanguage,
  { brand: string; home: string; help: string; skip: string }
> = {
  en: {
    brand: "SipNena",
    home: "Home",
    help: "Help & FAQ",
    skip: "Skip to content",
  },
  si: {
    brand: "සිප්නැණ",
    home: "මුල් පිටුව",
    help: "උදව් සහ FAQ",
    skip: "ප්‍රධාන අන්තර්ගතයට යන්න",
  },
  ta: {
    brand: "சிப்நென",
    home: "முகப்பு",
    help: "உதவி & FAQ",
    skip: "முதன்மை உள்ளடக்கத்திற்குச் செல்",
  },
};

interface PublicPageShellProps {
  lang: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  toast?: string | null;
  children: ReactNode;
}

export function PublicPageShell({
  lang,
  onLanguageChange,
  toast,
  children,
}: PublicPageShellProps) {
  const copy = HELP_COPY[lang];
  const pub = PUBLIC_COPY[lang];

  return (
    <div className="sipnena-onboarding flex min-h-svh flex-col bg-[var(--sn-cream)] text-[var(--sn-text-main)] antialiased">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[var(--sn-primary)] focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-white"
      >
        {pub.skip}
      </a>

      <header className="sticky top-0 z-30 border-b border-[var(--sn-border)] bg-[var(--sn-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--sn-primary)] text-[var(--sn-cream)]">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-lg font-black leading-tight text-[var(--sn-text-main)]">
                {pub.brand}
              </span>
              <span className="hidden truncate text-xs font-semibold text-[var(--sn-text-muted)] sm:block">
                {copy.platformBadge}
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <CompactLanguageSwitcher
              selectedLang={lang}
              onLanguageChange={onLanguageChange}
              size="sm"
              showLabel={false}
            />
            <Link
              to="/"
              className="rounded-xl border border-[var(--sn-border)] bg-white px-3 py-2 text-xs font-bold text-[var(--sn-text-main)]"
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

      <footer className="border-t border-[var(--sn-border)] bg-[var(--sn-surface)]">
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-5 text-xs font-semibold text-[var(--sn-text-muted)] sm:px-6">
          <Link
            to="/help"
            className="hover:text-[var(--sn-primary)] hover:underline"
          >
            {pub.help}
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/terms"
            className="hover:text-[var(--sn-primary)] hover:underline"
          >
            {copy.tabTerms}
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/privacy"
            className="hover:text-[var(--sn-primary)] hover:underline"
          >
            {copy.tabPrivacy}
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/"
            className="hover:text-[var(--sn-primary)] hover:underline"
          >
            {pub.home}
          </Link>
        </div>
      </footer>

      {toast ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm rounded-xl bg-[var(--sn-primary)] px-4 py-3 text-center text-sm font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}
