import { useState } from "react";
import type { StudentAccount } from "@/data/courses";
import type {
  ParentGuardianAccount,
  ParentGuardianLink,
  ParentLinkRequest,
} from "@/data/parent-guardian-links";
import { AdminParentLinkRequestCard } from "./parent-links-request-card";
import type { AdminParentLinksCopy } from "./parent-links-strings";

export {
  matchStudentForRequest,
  type StudentMatchKind,
} from "./parent-links-match";

interface Props {
  requests: ParentLinkRequest[];
  links: ParentGuardianLink[];
  guardians: ParentGuardianAccount[];
  students: StudentAccount[];
  copy: AdminParentLinksCopy;
  onLinked: () => void;
  onRejected: () => void;
  onNeedStudent: () => void;
}

type QueueTab = "pending" | "linked" | "rejected";

export function AdminParentLinksPending({
  requests,
  links,
  guardians,
  students,
  copy,
  onLinked,
  onRejected,
  onNeedStudent,
}: Props) {
  const [tab, setTab] = useState<QueueTab>("pending");
  const [selectedByRequest, setSelectedByRequest] = useState<
    Record<string, string>
  >({});
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const pending = requests.filter((r) => r.status === "pending");
  const approved = requests.filter((r) => r.status === "linked");
  const rejected = requests.filter((r) => r.status === "rejected");
  const visible =
    tab === "pending" ? pending : tab === "linked" ? approved : rejected;

  return (
    <section className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.queueHeading}
          </h2>
          <p className="mt-0.5 text-sm text-[var(--sn-text-secondary)]">
            {copy.queueSub}
          </p>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Request status"
        >
          {(
            [
              ["pending", copy.tabPending, pending.length],
              ["linked", copy.tabApproved, approved.length],
              ["rejected", copy.tabRejected, rejected.length],
            ] as const
          ).map(([id, label, count]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              data-testid={`admin-links-tab-${id}`}
              onClick={() => setTab(id)}
              className={`min-h-11 rounded-full px-4 text-xs font-extrabold transition ${
                tab === id
                  ? "bg-[#111827] text-amber-300"
                  : "border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] text-[var(--sn-text-secondary)] hover:text-[var(--sn-text-main)]"
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
          {tab === "pending"
            ? copy.noPending
            : tab === "linked"
              ? copy.noApproved
              : copy.noRejected}
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((r) => (
            <AdminParentLinkRequestCard
              key={r.id}
              request={r}
              tab={tab}
              guardian={guardians.find((g) => g.id === r.guardianId)}
              students={students}
              links={links}
              copy={copy}
              selectedStudentId={selectedByRequest[r.id]}
              isRejecting={rejectingId === r.id}
              rejectReason={rejectReason}
              onSelectStudent={(studentId) =>
                setSelectedByRequest((prev) => ({ ...prev, [r.id]: studentId }))
              }
              onToggleReject={() => {
                setRejectingId(rejectingId === r.id ? null : r.id);
                setRejectReason("");
              }}
              onRejectReasonChange={setRejectReason}
              onLinked={() => {
                setRejectingId(null);
                onLinked();
              }}
              onRejected={() => {
                setRejectingId(null);
                setRejectReason("");
                onRejected();
              }}
              onNeedStudent={onNeedStudent}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
