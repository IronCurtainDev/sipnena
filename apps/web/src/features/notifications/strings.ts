export type NotifCategory = "all" | "live" | "doubt" | "exam";

export interface NotificationItem {
  id: string;
  category: Exclude<NotifCategory, "all">;
  title: string;
  body: string;
  time: string;
  to: string;
}

export const NOTIF_COPY = {
  pageTitle: "Notifications Center",
  catAll: "All",
  catLive: "Live Classes",
  catDoubt: "Doubt Replies",
  catExam: "Exam Countdowns",
  markAllBtn: "Mark all as read",
  markedToast: "All notifications marked as read",
} as const;

export const NOTIFICATIONS: NotificationItem[] = [];
