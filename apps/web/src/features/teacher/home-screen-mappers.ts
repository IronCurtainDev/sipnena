import type { Course, CourseDoubt } from "@repo/contracts";
import type { TeacherAccount } from "@/data/courses";
import type { TeacherMeProfile } from "@repo/contracts";
import type { PrototypeDoubt } from "@/lib/prototype-seed";
import type { TeacherLiveSession } from "@/lib/prototype-state";

const DAY_KEYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function teacherFromMe(profile: TeacherMeProfile): TeacherAccount {
  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    subjects: profile.subjects,
    bio: profile.bio ?? undefined,
    phone: profile.phone ?? undefined,
    avatarInitials: profile.avatarInitials,
    avatarUrl: profile.avatarUrl ?? undefined,
    status: profile.status,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export function liveToPanelSession(session: {
  id: string;
  ownerUserId: string;
  title: string;
  startsAt: string;
  meetingUrl: string | null;
}): TeacherLiveSession {
  const date = new Date(session.startsAt);
  const day = DAY_KEYS[date.getDay()] ?? "Mon";
  return {
    id: session.id,
    teacherId: session.ownerUserId,
    day,
    time: date.toLocaleTimeString("en-LK", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    subject: "Science",
    grade: 8,
    topic: session.title,
    mediumLabel: "",
    channel: "Zoom Live",
    meetingUrl: session.meetingUrl ?? "",
    materialsReady: false,
    streamKey: "",
  };
}

export function doubtToPanel(
  doubt: CourseDoubt,
  course: Course | undefined,
): PrototypeDoubt {
  return {
    id: doubt.id,
    studentName: doubt.authorName,
    grade: course?.grade ?? 8,
    subject: course?.subject ?? "Science",
    courseId: doubt.courseId,
    lessonTitle: course?.title ?? "Course",
    question: doubt.body,
    createdAt: doubt.createdAt,
    status: doubt.replyBody ? "answered" : "pending",
    upvotes: doubt.upvotes,
    reply: doubt.replyBody
      ? {
          teacherName: "You",
          text: doubt.replyBody,
          repliedAt: doubt.replyAt ?? "",
        }
      : undefined,
  };
}
