import { Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Clock, XCircle } from "lucide-react";
import { DEFAULT_ACTIVE_GUARDIAN_ID } from "@/data/parent-guardian-links";
import { cancelParentLinkRequest } from "@/data/parent-guardian-mutations";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { formatDate } from "@/lib/format";
import { usePrototypeState } from "@/lib/prototype-state";
import { ParentLinkRequestForm } from "./link-request-form";
import { PARENT_LINK_REQUEST_COPY } from "./link-request-strings";

export function ParentLinkRequestScreen() {
  const { state } = usePrototypeState();
  const copy = PARENT_LINK_REQUEST_COPY;
  const guardianId = state.activeGuardianId || DEFAULT_ACTIVE_GUARDIAN_ID;
  const myRequests = state.parentLinkRequests.filter(
    (r) => r.guardianId === guardianId,
  );
  const pendingCount = myRequests.filter((r) => r.status === "pending").length;

  return (
    <SipNenaPortalShell title={copy.pageTitle} roleOverride="parent">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/parent"
            aria-label={copy.backLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)] hover:bg-[var(--sn-surface-muted)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </Link>
          <div>
            <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
              {copy.pageTitle}
            </h2>
            <p className="text-sm text-[var(--sn-text-secondary)]">
              {copy.pageSub}
            </p>
          </div>
        </div>
      </div>

      <section
        aria-label="How verification works"
        className="grid grid-cols-1 gap-3 md:grid-cols-3"
      >
        {copy.steps.map((step) => (
          <div
            key={step.num}
            className="flex items-start gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 shadow-xs"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--sn-olive)] text-sm font-black text-[var(--sn-primary)]">
              {step.num}
            </span>
            <div>
              <p className="text-sm font-extrabold text-[var(--sn-text-main)]">
                {step.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--sn-text-secondary)]">
                {step.detail}
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ParentLinkRequestForm guardianId={guardianId} copy={copy} />
        </div>

        <section className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[var(--sn-text-main)]">
                {copy.requestsHeading}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--sn-text-secondary)]">
                {copy.requestsSub}
              </p>
            </div>
            {pendingCount > 0 ? (
              <span className="rounded-full bg-[var(--sn-olive)] px-3 py-1 text-xs font-extrabold text-[var(--sn-primary)]">
                {pendingCount} pending
              </span>
            ) : null}
          </div>

          {myRequests.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-5 text-sm text-[var(--sn-text-secondary)]">
              {copy.noRequests}
            </p>
          ) : (
            <ul className="space-y-3">
              {myRequests.map((r) => (
                <li
                  key={r.id}
                  className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-4"
                  data-testid={`parent-link-request-${r.id}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-base font-extrabold text-[var(--sn-text-main)]">
                        {r.childName}
                      </p>
                      <p className="text-xs text-[var(--sn-text-secondary)]">
                        {copy.relationship[r.relationship]}
                        {r.childGrade ? ` · Grade ${r.childGrade}` : ""}
                        {r.childMedium
                          ? ` · ${copy.medium[r.childMedium]}`
                          : ""}
                      </p>
                      {r.childEmail ? (
                        <p className="text-xs font-semibold text-[var(--sn-text-main)]">
                          {r.childEmail}
                        </p>
                      ) : null}
                      {r.contactPhone ? (
                        <p className="text-xs text-[var(--sn-text-secondary)]">
                          Phone: {r.contactPhone}
                        </p>
                      ) : null}
                      <p className="text-xs text-[var(--sn-text-muted)]">
                        Sent {formatDate(r.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                        r.status === "pending"
                          ? "bg-[var(--sn-olive)] text-[var(--sn-primary)]"
                          : r.status === "linked"
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-rose-100 text-rose-900"
                      }`}
                    >
                      {r.status === "pending" ? (
                        <Clock className="h-3.5 w-3.5" aria-hidden />
                      ) : r.status === "linked" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" aria-hidden />
                      )}
                      <span>
                        {r.status === "pending"
                          ? copy.statusPending
                          : r.status === "linked"
                            ? copy.statusLinked
                            : copy.statusRejected}
                      </span>
                    </span>
                  </div>

                  {r.note ? (
                    <p className="rounded-xl bg-[var(--sn-surface)] px-3 py-2 text-xs text-[var(--sn-text-secondary)]">
                      “{r.note}”
                    </p>
                  ) : null}

                  {r.status === "pending" ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--sn-border)] pt-3">
                      <span className="text-xs font-medium text-[var(--sn-text-secondary)]">
                        {copy.pendingHint}
                      </span>
                      <button
                        type="button"
                        data-testid={`parent-link-cancel-${r.id}`}
                        onClick={() =>
                          cancelParentLinkRequest(guardianId, r.id)
                        }
                        className="inline-flex min-h-11 items-center rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3.5 text-xs font-bold text-[var(--sn-text-main)] hover:border-rose-300 hover:text-rose-800"
                      >
                        {copy.cancelBtn}
                      </button>
                    </div>
                  ) : r.status === "linked" && r.studentId ? (
                    <div className="border-t border-[var(--sn-border)] pt-3">
                      <Link
                        to="/parent/child/$studentId"
                        params={{ studentId: r.studentId }}
                        data-testid={`parent-link-open-child-${r.id}`}
                        className="inline-flex min-h-11 items-center rounded-xl bg-[var(--sn-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--sn-primary-hover)]"
                      >
                        {copy.openChildBtn}
                      </Link>
                    </div>
                  ) : r.status === "rejected" ? (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-950">
                      <span className="font-extrabold">
                        {copy.staffReasonPrefix}{" "}
                      </span>
                      <span>
                        {r.rejectionReason || copy.rejectedDefaultReason}
                      </span>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </SipNenaPortalShell>
  );
}
