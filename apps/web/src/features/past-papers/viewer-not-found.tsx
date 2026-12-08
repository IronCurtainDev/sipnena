import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { PAST_PAPERS_COPY } from "./strings";

export function PastPaperNotFound() {
  const copy = PAST_PAPERS_COPY;
  return (
    <NenaLokaPortalShell title={copy.pageTitle} roleOverride="student">
      <div className="rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-8 text-center">
        <h2 className="text-lg font-extrabold text-[var(--nl-text-main)]">
          {copy.notFoundTitle}
        </h2>
        <p className="mt-2 text-sm text-[var(--nl-text-secondary)]">
          {copy.notFoundText}
        </p>
        <Link
          to="/student/past-papers"
          className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--nl-primary)] px-4 py-2 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.backLink}
        </Link>
      </div>
    </NenaLokaPortalShell>
  );
}
