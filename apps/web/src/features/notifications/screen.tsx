import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCheck,
  MessageSquareReply,
  Radio,
} from "lucide-react";
import { resolveActiveStudentId, useCoursesStore } from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { usePrototypeState } from "@/lib/prototype-state";
import {
  announcementsAsNotifications,
  deadlinesAsNotifications,
} from "./announcements-as-notifs";
import { NOTIF_COPY, NOTIFICATIONS, type NotifCategory } from "./strings";

export function NotificationsScreen() {
  const { state, update } = usePrototypeState();
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const copy = NOTIF_COPY;
  const [category, setCategory] = useState<NotifCategory>("all");
  const studentId = resolveActiveStudentId(store.activeStudentId);

  const feed = useMemo(() => {
    const deadlineNotifs = deadlinesAsNotifications(store, studentId);
    const announcementNotifs = announcementsAsNotifications(store, studentId);
    return [...deadlineNotifs, ...announcementNotifs, ...NOTIFICATIONS];
  }, [store, studentId]);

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
    <SipNenaPortalShell
      title={copy.pageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[var(--sn-border)] bg-white p-5 shadow-xs">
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
                  ? "bg-[var(--sn-primary)] text-white"
                  : "bg-[var(--sn-surface-muted)] text-[var(--sn-text-secondary)]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-olive)] px-4 py-2 text-xs font-bold text-[var(--sn-primary)]"
        >
          <CheckCheck className="h-4 w-4" />
          <span>{copy.markAllBtn}</span>
        </button>
      </section>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 text-sm text-[var(--sn-text-secondary)]">
            {"No notifications yet."}
          </p>
        ) : (
          filtered.map((n) => {
            const isRead = state.readNotificationIds.includes(n.id);
            const Icon =
              n.category === "deadlines"
                ? n.urgent
                  ? AlertTriangle
                  : CalendarClock
                : n.category === "live"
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
                    ? "border-[var(--sn-border)] bg-white"
                    : n.urgent
                      ? "border-rose-300 bg-rose-50/70"
                      : "border-[var(--sn-primary)] bg-[var(--sn-olive)]/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      n.urgent
                        ? "bg-rose-100 text-rose-800"
                        : "bg-[var(--sn-surface)] text-[var(--sn-primary)]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[var(--sn-text-main)]">
                        {n.title}
                      </h3>
                      {n.sourceLabel ? (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            n.urgent
                              ? "bg-rose-100 text-rose-900"
                              : "bg-[var(--sn-surface-muted)] text-[var(--sn-text-secondary)]"
                          }`}
                        >
                          {n.sourceLabel}
                        </span>
                      ) : null}
                      {!isRead && (
                        <span className="h-2 w-2 rounded-full bg-rose-600" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--sn-text-secondary)]">
                      {n.body}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[var(--sn-text-muted)]">
                      <Bell className="h-3 w-3" /> {n.time}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </SipNenaPortalShell>
  );
}
