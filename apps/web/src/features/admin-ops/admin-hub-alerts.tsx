import { Link } from "@tanstack/react-router";
import { Flag, Link2 } from "lucide-react";
import type {
  ParentGuardianAccount,
  ParentGuardianReport,
  ParentLinkRequest,
} from "@/data/parent-link-types";
import { GUARDIAN_ISSUE_REASON_LABELS } from "@/data/parent-guardian-reports";

interface Props {
  pendingRequests: ParentLinkRequest[];
  openReports: ParentGuardianReport[];
  guardians: ParentGuardianAccount[];
}

export function AdminHubActionBanners({
  pendingRequests,
  openReports,
  guardians,
}: Props) {
  if (pendingRequests.length === 0 && openReports.length === 0) return null;

  return (
    <div className="space-y-3">
      {openReports.length > 0 ? (
        <section
          data-testid="admin-open-reports-banner"
          className="flex flex-col gap-4 rounded-3xl border border-rose-300 bg-rose-50 p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-200 px-3 py-1 text-xs font-extrabold text-rose-950">
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Safety &amp; access report</span>
              </span>
              <h3 className="text-base font-extrabold text-rose-950">
                {openReports.length} parent access{" "}
                {openReports.length === 1 ? "report" : "reports"} waiting for
                admin review
              </h3>
            </div>
            <ul className="flex flex-wrap gap-2">
              {openReports.slice(0, 3).map((rep) => {
                const reporter = guardians.find(
                  (g) => g.id === rep.reporterGuardianId,
                );
                return (
                  <li
                    key={rep.id}
                    className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    {reporter?.name ?? "Parent"} · {rep.studentName}
                    {rep.targetGuardianName
                      ? ` (${rep.targetGuardianName})`
                      : ""}
                    {" — "}
                    {GUARDIAN_ISSUE_REASON_LABELS[rep.reason]}
                  </li>
                );
              })}
            </ul>
          </div>
          <Link
            to="/admin/links"
            data-testid="admin-review-open-reports"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-rose-700 px-5 text-sm font-bold text-white hover:bg-rose-800"
          >
            Review reports →
          </Link>
        </section>
      ) : null}

      {pendingRequests.length > 0 ? (
        <section
          data-testid="admin-pending-links-banner"
          className="flex flex-col gap-4 rounded-3xl border border-amber-300 bg-amber-50 p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-200 px-3 py-1 text-xs font-extrabold text-amber-950">
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Action needed</span>
              </span>
              <h3 className="text-base font-extrabold text-amber-950">
                {pendingRequests.length} parent link{" "}
                {pendingRequests.length === 1 ? "request" : "requests"} waiting
                for verification
              </h3>
            </div>
            <ul className="flex flex-wrap gap-2">
              {pendingRequests.slice(0, 3).map((req) => {
                const guardian = guardians.find((g) => g.id === req.guardianId);
                return (
                  <li
                    key={req.id}
                    className="rounded-xl border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    {guardian?.name ?? "Parent"} → {req.childName}
                    {req.childGrade ? ` (G${req.childGrade})` : ""}
                    {req.childEmail ? ` · ${req.childEmail}` : ""}
                  </li>
                );
              })}
            </ul>
          </div>
          <Link
            to="/admin/links"
            data-testid="admin-review-pending-links"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl bg-[#111827] px-5 text-sm font-bold text-amber-300 hover:bg-slate-800"
          >
            Review &amp; approve →
          </Link>
        </section>
      ) : null}
    </div>
  );
}
