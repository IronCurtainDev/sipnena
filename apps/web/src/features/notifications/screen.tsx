import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CalendarClock,
  CheckCheck,
  MessageSquareReply,
  Radio,
} from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { useStudentAnnouncements } from "@/features/student/use-student-courses";
import { usePrototypeState } from "@/lib/prototype-state";
import { announcementsFromApi } from "./announcements-as-notifs";
import { NOTIF_COPY, type NotifCategory } from "./strings";

export function NotificationsScreen() {
  const { state, update } = usePrototypeState();
  const announcements = useStudentAnnouncements();
  const { toast, showToast } = useToastMessage();
  const copy = NOTIF_COPY;
  const [category, setCategory] = useState<NotifCategory>("all");

  const feed = useMemo(
    () => announcementsFromApi(announcements.data?.data ?? []),
    [announcements.data?.data],
  );

  const filtered = feed.filter((n) =>
    category === "all" ? true : n.category === category,
  );

  const markAllRead = () => {
    update((prev) => ({
      ...prev,
      readNotificationIds: feed.map((n) => n.id),
    }));
    showToast(copy.markedToast);
  };

  return (
    <NenaLokaPortalShell
      title={copy.pageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[var(--nl-border)] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: copy.catAll },
              { id: "deadlines", label: copy.catDeadlines },
              { id: "exam", label: copy.catExam },
              { id: "live", label: copy.catLive },
              { id: "doubt", label: copy.catDoubt },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                category === c.id
                  ? "bg-[var(--nl-primary)] text-white"
                  : "bg-[var(--nl-surface-muted)] text-[var(--nl-text-secondary)]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-olive)] px-4 py-2 text-xs font-bold text-[var(--nl-primary)]"
        >
          <CheckCheck className="h-4 w-4" />
          <span>{copy.markAllBtn}</span>
        </button>
      </section>

      <div className="space-y-3">
        {announcements.isLoading ? (
          <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 text-sm text-[var(--nl-text-secondary)]">
            Loading announcements…
          </p>
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 text-sm text-[var(--nl-text-secondary)]">
            No announcements yet.
          </p>
        ) : (
          filtered.map((n) => {
            const isRead = state.readNotificationIds.includes(n.id);
            const Icon =
              n.category === "live"
                ? Radio
                : n.category === "doubt"
                  ? MessageSquareReply
                  : CalendarClock;

            return (
              <Link
                key={n.id}
                to={n.to}
                search={n.search}
                data-testid={`notification-item-${n.id}`}
                onClick={() =>
                  !isRead &&
                  update((prev) => ({
                    ...prev,
                    readNotificationIds: [...prev.readNotificationIds, n.id],
                  }))
                }
                className={`flex items-start justify-between gap-3 rounded-3xl border p-4 shadow-xs transition ${
                  isRead
                    ? "border-[var(--nl-border)] bg-white"
                    : "border-[var(--nl-primary)] bg-[var(--nl-olive)]/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-surface)] text-[var(--nl-primary)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[var(--nl-text-main)]">
                        {n.title}
                      </h3>
                      {n.sourceLabel ? (
                        <span className="rounded-full bg-[var(--nl-surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--nl-text-secondary)]">
                          {n.sourceLabel}
                        </span>
                      ) : null}
                      {!isRead ? (
                        <span className="h-2 w-2 rounded-full bg-rose-600" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--nl-text-secondary)]">
                      {n.body}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[var(--nl-text-muted)]">
                      {n.time}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </NenaLokaPortalShell>
  );
}
