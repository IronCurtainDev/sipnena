import { Link } from "@tanstack/react-router";
import type { IctStrings } from "./strings";

interface IctFooterProps {
  t: IctStrings;
}

export function IctFooter({ t }: IctFooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[rgb(4_16_48/0.85)] px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold text-[var(--ict-text-muted)]">
          {t.footerRights}
        </p>
        <nav
          className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[var(--ict-cyan-soft)]"
          aria-label="Legal"
        >
          <Link to="/help" className="hover:text-white">
            {t.footerHelp}
          </Link>
          <Link to="/terms" className="hover:text-white">
            {t.footerTerms}
          </Link>
          <Link to="/privacy" className="hover:text-white">
            {t.footerPrivacy}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
