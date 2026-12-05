export type NotifCategory = "all" | "deadlines" | "live" | "doubt" | "exam";

export interface NotificationItem {
  id: string;
  category: Exclude<NotifCategory, "all">;
  title: string;
  body: string;
  time: string;
  to: string;
  search?: Record<string, string>;
  sourceLabel?: string;
  urgent?: boolean;
}

export const NOTIF_COPY = {
  pageTitle: "Notifications Center",
  catAll: "All",
  catDeadlines: "Deadlines & Alerts",
  catLive: "Live Classes",
  catDoubt: "Doubt Replies",
  catExam: "Announcements",
  markAllBtn: "Mark all as read",
  markedToast: "All notifications marked as read",
} as const;

export const NOTIFICATIONS: NotificationItem[] = [];
