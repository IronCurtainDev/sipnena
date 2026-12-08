import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import type { LandingStrings } from "./strings.types";

interface LandingFooterProps {
  onWhatsAppHelp: () => void;
  t: LandingStrings;
}

export function LandingFooter({ onWhatsAppHelp, t }: LandingFooterProps) {
  return (
    <footer className="border-t border-[var(--nl-border)] bg-[var(--nl-surface)] py-10 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-left focus:outline-none"
          >
            <span className="text-sm font-extrabold text-[var(--nl-text-main)] sm:text-base">
              {t.brandName}
            </span>
            <p className="text-xs text-[var(--nl-text-muted)]">
              {t.footerTagline}
            </p>
          </button>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row">
          <button
            type="button"
            onClick={onWhatsAppHelp}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-4 w-4 text-emerald-600" />
            <span>{t.whatsappContact}</span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[var(--nl-text-muted)]">
            <Link
              to="/privacy"
              className="hover:text-[var(--nl-primary)] hover:underline"
            >
              {t.privacyPolicy}
            </Link>
            <span>•</span>
            <Link
              to="/terms"
              className="hover:text-[var(--nl-primary)] hover:underline"
            >
              {t.termsOfService}
            </Link>
            <span>•</span>
            <Link
              to="/help"
              className="hover:text-[var(--nl-primary)] hover:underline"
            >
              Help & FAQ
            </Link>
            <span>•</span>
            <Link
              to="/parent"
              className="hover:text-[var(--nl-primary)] hover:underline"
            >
              Parent Portal
            </Link>
            <span>•</span>
            <Link
              to="/teacher"
              className="hover:text-[var(--nl-primary)] hover:underline"
            >
              {t.forTeachers}
            </Link>
            <span>•</span>
            <Link
              to="/admin"
              className="hover:text-[var(--nl-primary)] hover:underline"
            >
              Admin Ops
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400">
          {t.curriculumAccreditation}
        </p>
      </div>
    </footer>
  );
}
