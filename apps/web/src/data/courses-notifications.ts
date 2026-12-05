import type { CourseStoreState, DeadlineNotification } from "./course-types";
import {
  getCourseDeadlineRows,
  getStudentDeadlineItems,
  lessonKindLabel,
} from "./courses-deadlines";
import { updateCourseStore } from "./courses-store-core";

export function buildAutomaticDeadlineNotifications(
  store: CourseStoreState,
  studentIds: string[],
  nowMs = Date.now(),
): DeadlineNotification[] {
  const list: DeadlineNotification[] = [];
  for (const studentId of studentIds) {
    for (const item of getStudentDeadlineItems(store, studentId, nowMs)) {
      const kindText = lessonKindLabel(item.lessonKind);
      const dueDate = item.dueAt?.slice(0, 10) ?? "";
      if (item.status === "overdue") {
        list.push({
          id: `sys-missed:${studentId}:${item.lessonId}`,
          studentId,
          courseId: item.courseId,
          lessonId: item.lessonId,
          kind: "deadline-missed",
          title: `Deadline missed: ${item.lessonTitle}`,
          message: `${item.studentName} has not completed this ${kindText} in ${item.courseTitle} (due ${dueDate}).`,
          dueAt: item.dueAt,
          createdAt: item.dueAt ?? new Date(nowMs).toISOString(),
          source: "system",
          notifyParent: true,
        });
      } else if (item.status === "due-soon") {
        list.push({
          id: `sys-upcoming:${studentId}:${item.lessonId}`,
          studentId,
          courseId: item.courseId,
          lessonId: item.lessonId,
          kind: "deadline-upcoming",
          title: `Due soon: ${item.lessonTitle}`,
          message: `Complete this ${kindText} in ${item.courseTitle} before ${dueDate}.`,
          dueAt: item.dueAt,
          createdAt: new Date(nowMs).toISOString(),
          source: "system",
          notifyParent: false,
        });
      }
    }
  }
  return list;
}

export function getAllStudentNotifications(
  store: CourseStoreState,
  studentId: string,
  nowMs = Date.now(),
): DeadlineNotification[] {
  if (!studentId) return [];
  const auto = buildAutomaticDeadlineNotifications(store, [studentId], nowMs);
  const manual = (store.notifications ?? []).filter(
    (n) => n.studentId === studentId,
  );
  return [...manual, ...auto].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function getParentDeadlineNotifications(
  store: CourseStoreState,
  studentIds: string[],
  nowMs = Date.now(),
): DeadlineNotification[] {
  if (studentIds.length === 0) return [];
  const idSet = new Set(studentIds);
  const auto = buildAutomaticDeadlineNotifications(
    store,
    studentIds,
    nowMs,
  ).filter((n) => n.notifyParent);
  const manual = (store.notifications ?? []).filter(
    (n) => idSet.has(n.studentId) && n.notifyParent !== false,
  );
  return [...manual, ...auto].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function getTeacherOverdueSummary(
  store: CourseStoreState,
  teacherId: string | null | undefined,
  nowMs = Date.now(),
): {
  overdueTaskCount: number;
  overdueStudentCount: number;
  firstOverdueCourseId: string | null;
} {
  if (!teacherId) {
    return {
      overdueTaskCount: 0,
      overdueStudentCount: 0,
      firstOverdueCourseId: null,
    };
  }
  let overdueTaskCount = 0;
  let firstOverdueCourseId: string | null = null;
  const studentIds = new Set<string>();
  const owned = store.courses.filter(
    (c) => c.teacherId === teacherId && c.status === "published",
  );
  for (const course of owned) {
    for (const row of getCourseDeadlineRows(store, course.id, nowMs)) {
      if (row.counts.overdue > 0) {
        overdueTaskCount += 1;
        if (!firstOverdueCourseId) firstOverdueCourseId = course.id;
        for (const e of row.entries) {
          if (e.status === "overdue") studentIds.add(e.studentId);
        }
      }
    }
  }
  return {
    overdueTaskCount,
    overdueStudentCount: studentIds.size,
    firstOverdueCourseId,
  };
}

export function sendDeadlineReminder(input: {
  studentIds: string[];
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  courseTitle: string;
  dueAt?: string;
  customMessage?: string;
  notifyParent?: boolean;
}): number {
  const uniqueIds = [...new Set(input.studentIds.filter(Boolean))];
  if (uniqueIds.length === 0) return 0;
  const now = new Date().toISOString();
  const stamp = Date.now();
  const dueSuffix = input.dueAt ? ` (due ${input.dueAt.slice(0, 10)})` : "";
  const body =
    input.customMessage?.trim() ||
    `Please complete "${input.lessonTitle}" in ${input.courseTitle}${dueSuffix}.`;

  updateCourseStore((prev) => {
    const created: DeadlineNotification[] = uniqueIds.map((studentId, idx) => ({
      id: `rem-${stamp}-${idx}-${studentId}`,
      studentId,
      courseId: input.courseId,
      lessonId: input.lessonId,
      kind: "teacher-reminder",
      title: `Teacher reminder: ${input.lessonTitle}`,
      message: body,
      dueAt: input.dueAt,
      createdAt: now,
      source: "teacher",
      notifyParent: input.notifyParent ?? true,
    }));
    return {
      ...prev,
      notifications: [...created, ...(prev.notifications ?? [])],
    };
  });
  return uniqueIds.length;
}
