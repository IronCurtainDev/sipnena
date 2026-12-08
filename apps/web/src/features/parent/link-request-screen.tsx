import { Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Clock, XCircle } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { formatDate } from "@/lib/format";
import { ParentLinkRequestForm } from "./link-request-form";
import { PARENT_LINK_REQUEST_COPY } from "./link-request-strings";
import { useParentLinkRequests } from "./use-parent-api";

export function ParentLinkRequestScreen() {
  const copy = PARENT_LINK_REQUEST_COPY;
  const requestsQuery = useParentLinkRequests();
  const myRequests = requestsQuery.data ?? [];
  const pendingCount = myRequests.filter((r) => r.status === "pending").length;

  return (
    <NenaLokaPortalShell title={copy.pageTitle} roleOverride="parent">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/parent"
            aria-label={copy.backLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)] hover:bg-[var(--nl-surface-muted)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </Link>
          <div>
            <h2 className="text-xl font-extrabold text-[var(--nl-text-main)]">
              {copy.pageTitle}
            </h2>
            <p className="text-sm text-[var(--nl-text-secondary)]">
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
            className="flex items-start gap-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 shadow-xs"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--nl-olive)] text-sm font-black text-[var(--nl-primary)]">
              {step.num}
            </span>
            <div>
              <p className="text-sm font-extrabold text-[var(--nl-text-main)]">
                {step.title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--nl-text-secondary)]">
                {step.detail}
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ParentLinkRequestForm copy={copy} />
        </div>

        <section className="space-y-4 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xs lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[var(--nl-text-main)]">
                {copy.requestsHeading}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--nl-text-secondary)]">
                {copy.requestsSub}
              </p>
            </div>
            {pendingCount > 0 ? (
              <span className="rounded-full bg-[var(--nl-olive)] px-3 py-1 text-xs font-extrabold text-[var(--nl-primary)]">
                {pendingCount} pending
              </span>
            ) : null}
          </div>

          {requestsQuery.isLoading ? (
            <p className="text-sm text-[var(--nl-text-secondary)]">Loading…</p>
          ) : myRequests.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[var(--nl-border)] p-5 text-sm text-[var(--nl-text-secondary)]">
              {copy.noRequests}
            </p>
          ) : (
            <ul className="space-y-3">
              {myRequests.map((r) => (
                <li
                  key={r.id}
                  className="space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] p-4"
                  data-testid={`parent-link-request-${r.id}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-base font-extrabold text-[var(--nl-text-main)]">
                        {r.childName}
                      </p>
                      <p className="text-xs text-[var(--nl-text-secondary)]">
                        {copy.relationship[r.relationship]}
                        {r.childGrade ? ` · Grade ${r.childGrade}` : ""}
                        {r.childMedium
                          ? ` · ${copy.medium[r.childMedium]}`
                          : ""}
                      </p>
                      {r.childEmail ? (
                        <p className="text-xs font-semibold text-[var(--nl-text-main)]">
                          {r.childEmail}
                        </p>
                      ) : null}
                      <p className="text-xs text-[var(--nl-text-muted)]">
                        Sent {formatDate(r.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                        r.status === "pending"
                          ? "bg-[var(--nl-olive)] text-[var(--nl-primary)]"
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
                    <p className="rounded-xl bg-[var(--nl-surface)] px-3 py-2 text-xs text-[var(--nl-text-secondary)]">
                      “{r.note}”
                    </p>
                  ) : null}

                  {r.status === "pending" ? (
                    <p className="border-t border-[var(--nl-border)] pt-3 text-xs font-medium text-[var(--nl-text-secondary)]">
                      {copy.pendingHint}
                    </p>
                  ) : r.status === "linked" && r.studentUserId ? (
                    <div className="border-t border-[var(--nl-border)] pt-3">
                      <Link
                        to="/parent/child/$studentId"
                        params={{ studentId: r.studentUserId }}
                        data-testid={`parent-link-open-child-${r.id}`}
                        className="inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--nl-primary-hover)]"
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
    </NenaLokaPortalShell>
  );
}
