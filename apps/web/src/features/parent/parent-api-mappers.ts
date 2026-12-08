import type { ParentChild, ParentChildCourse } from "@repo/contracts";
import type { StudentAccount } from "@/data/courses";
import type { GuardianRelationship } from "@/data/parent-guardian-links";
import type { ParentChildStats, ParentCourseProgressRow } from "./child-stats";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "ST";
}

export function mapParentChildToStudent(child: ParentChild): StudentAccount {
  return {
    id: child.studentUserId,
    name: child.name,
    email: child.email,
    grade: child.grade ?? 6,
    medium: child.medium ?? "en",
    avatarInitials: initials(child.name),
    xp: 0,
  };
}

export function mapChildCoursesToStats(
  courses: ParentChildCourse[],
): ParentChildStats {
  const courseProgress: ParentCourseProgressRow[] = courses.map((course) => {
    const total = Math.max(course.totalPublishedLessons, 1);
    return {
      courseId: course.courseId,
      title: course.title,
      completed: course.completedLessons,
      total,
      percent: Math.round((course.completedLessons / total) * 100),
    };
  });
  return {
    enrolledCourses: courses.length,
    lessonsCompleted: courses.reduce(
      (sum, course) => sum + course.completedLessons,
      0,
    ),
    quizAttempts: courses.reduce(
      (sum, course) => sum + (course.quizAttemptsCount ?? 0),
      0,
    ),
    overdueCount: courses.reduce(
      (sum, course) => sum + (course.overdueCount ?? 0),
      0,
    ),
    upcomingCount: 0,
    courseProgress,
  };
}

export function mapRelationship(value: string): GuardianRelationship {
  if (value === "mother" || value === "father" || value === "guardian") {
    return value;
  }
  return "guardian";
}
