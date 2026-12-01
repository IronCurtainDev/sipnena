import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { DEFAULT_ACTIVE_GUARDIAN_ID } from "@/data/parent-guardian-links";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { usePrototypeState } from "@/lib/prototype-state";
import { ParentLinkRequestForm } from "./link-request-form";
import { PARENT_LINK_REQUEST_COPY } from "./link-request-strings";

export function ParentLinkRequestScreen() {
  const [lang, setLang] = useSipNenaLanguage();
  const { state } = usePrototypeState();
  const copy = PARENT_LINK_REQUEST_COPY[lang];
  const guardianId = state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID;
  const myRequests = state.parentLinkRequests.filter(
    (r) => r.guardianId === guardianId,
  );

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.pageTitle}
      roleOverride="parent"
    >
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/parent"
          aria-label={copy.backLabel}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </Link>
        <p className="text-sm font-bold text-[var(--sn-text-secondary)]">
          {copy.backLabel}
        </p>
      </div>

      <ParentLinkRequestForm guardianId={guardianId} copy={copy} />

      <section className="space-y-3">
        <h3 className="text-lg font-extrabold text-[var(--sn-text-main)]">
          {copy.requestsHeading}
        </h3>
        {myRequests.length === 0 ? (
          <p className="text-sm text-[var(--sn-text-secondary)]">
            {copy.noRequests}
          </p>
        ) : (
          <ul className="space-y-2">
            {myRequests.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 py-3"
                data-testid={`parent-link-request-${r.id}`}
              >
                <div>
                  <p className="font-bold text-[var(--sn-text-main)]">
                    {r.childName}
                  </p>
                  <p className="text-xs text-[var(--sn-text-secondary)]">
                    {copy.relationship[r.relationship]}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    r.status === "pending"
                      ? "bg-[var(--sn-olive)] text-[var(--sn-primary)]"
                      : r.status === "linked"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-orange-50 text-[var(--sn-warning-text,#9A3412)]"
                  }`}
                >
                  {r.status === "pending"
                    ? copy.statusPending
                    : r.status === "linked"
                      ? copy.statusLinked
                      : copy.statusRejected}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </SipNenaPortalShell>
  );
}
