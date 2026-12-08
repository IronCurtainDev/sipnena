import { Link } from "@tanstack/react-router";
import { HelpCircle, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { brand } from "@/lib/brand";
import { LEGAL_DOCS_TRANSLATED, type LegalDocKind } from "./legal-strings";
import { PublicPageShell } from "./public-page-shell";
import { HELP_COPY } from "./strings";

export type { LegalDocKind } from "./legal-strings";

export function LegalDocumentScreen({ kind }: { kind: LegalDocKind }) {
  const copy = HELP_COPY;
  const doc = LEGAL_DOCS_TRANSLATED[kind];

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${doc.title} · ${brand.name}`;
    return () => {
      document.title = previousTitle || brand.name;
    };
  }, [doc.title]);

  const tabClass = (active: boolean) =>
    `rounded-xl px-3.5 py-2 text-xs font-bold ${
      active
        ? "bg-[var(--nl-primary)] text-white"
        : "border border-[var(--nl-border)] bg-white text-[var(--nl-text-secondary)]"
    }`;

  return (
    <PublicPageShell>
      <div className="flex flex-wrap gap-2">
        <Link to="/help" className={tabClass(false)}>
          {copy.backHelpBtn}
        </Link>
        <Link to="/terms" className={tabClass(kind === "terms")}>
          {copy.tabTerms}
        </Link>
        <Link to="/privacy" className={tabClass(kind === "privacy")}>
          {copy.tabPrivacy}
        </Link>
      </div>

      <article className="space-y-5 rounded-3xl border border-[var(--nl-border)] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--nl-olive)] px-3 py-1 text-xs font-bold text-[var(--nl-primary)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{copy.platformBadge}</span>
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-[var(--nl-text-main)]">
              {doc.title}
            </h1>
          </div>
          <span className="text-xs font-semibold text-[var(--nl-text-muted)]">
            {copy.lastUpdatedPrefix} {doc.updated}
          </span>
        </div>

        <div className="space-y-4">
          {doc.sections.map((sec) => (
            <section key={sec.heading} className="space-y-1.5">
              <h2 className="text-sm font-extrabold text-[var(--nl-text-main)]">
                {sec.heading}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--nl-text-secondary)] sm:text-sm">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-4">
          <Link
            to="/help"
            className="inline-flex items-center gap-2 rounded-2xl bg-[var(--nl-primary)] px-5 py-2.5 text-xs font-bold text-white"
          >
            <HelpCircle className="h-4 w-4" />
            <span>{copy.contactHelpBtn}</span>
          </Link>
        </div>
      </article>
    </PublicPageShell>
  );
}
