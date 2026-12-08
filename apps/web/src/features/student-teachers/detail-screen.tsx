import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Users } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import {
  useStudentCatalog,
  useStudentLiveSessions,
} from "@/features/student/use-student-courses";
import { useStudentTeacher } from "@/features/student/use-student-teachers";
import { formatSubject } from "@/lib/i18n-common";
import { useOptionalRouteParam } from "@/lib/route-params";
import { STUDENT_TEACHERS_COPY } from "./strings";
import { TeacherDetailCourses } from "./teacher-detail-courses";
import { TeacherDetailSessions } from "./teacher-detail-sessions";
import type { TeacherPublicSession } from "./teacher-session-types";
import { TeacherDrawerProfile } from "./teacher-drawer-profile";

const DAY_ORDER = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function mapLiveSession(
  session: {
    id: string;
    courseId: string;
    title: string;
    startsAt: string;
    meetingUrl: string | null;
  },
  course?: { subject: string; grade: number },
): TeacherPublicSession {
  const start = new Date(session.startsAt);
  const day = DAY_ORDER[start.getDay()] ?? "Mon";
  return {
    id: session.id,
    day,
    time: start.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
    subject: course ? formatSubject("en", course.subject) : "Live",
    grade: course?.grade ?? 8,
    topic: session.title,
    channel: session.meetingUrl?.includes("zoom") ? "Zoom Live" : "Live class",
    meetingUrl: session.meetingUrl ?? undefined,
  };
}

export function StudentTeacherDetailScreen() {
  const teacherId = useOptionalRouteParam("teacherId");
  const teacherQuery = useStudentTeacher(teacherId);
  const catalogQuery = useStudentCatalog({ limit: 50 });
  const liveQuery = useStudentLiveSessions();
  const { toast, showToast } = useToastMessage();
  const copy = STUDENT_TEACHERS_COPY;

  const teacher = teacherQuery.data;
  const courses = useMemo(
    () =>
      (catalogQuery.data?.data ?? []).filter(
        (course) => course.ownerUserId === teacherId,
      ),
    [catalogQuery.data?.data, teacherId],
  );

  const courseById = useMemo(
    () => new Map(courses.map((course) => [course.id, course])),
    [courses],
  );

  const sessions = useMemo(() => {
    const rows = (liveQuery.data?.data ?? []).filter(
      (session): session is typeof session & { courseId: string } =>
        Boolean(session.courseId) && courseById.has(session.courseId!),
    );
    return rows
      .map((session) =>
        mapLiveSession(session, courseById.get(session.courseId)),
      )
      .sort(
        (a, b) =>
          new Date(
            liveQuery.data?.data.find((s) => s.id === a.id)?.startsAt ?? 0,
          ).getTime() -
          new Date(
            liveQuery.data?.data.find((s) => s.id === b.id)?.startsAt ?? 0,
          ).getTime(),
      );
  }, [courseById, liveQuery.data?.data]);

  const joinSession = (session: TeacherPublicSession) => {
    if (!session.meetingUrl) {
      showToast(copy.meetingMissing);
      return;
    }
    window.open(session.meetingUrl, "_blank", "noopener,noreferrer");
    showToast(copy.meetingOpened);
  };

  return (
    <NenaLokaPortalShell
      title={teacher?.name ?? copy.pageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      <div className="w-full space-y-6">
        <Link
          to="/student/teachers"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl px-1 text-sm font-bold text-[var(--nl-primary)] transition hover:bg-[var(--nl-olive)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {copy.backToTeachers}
        </Link>

        {teacherQuery.isLoading ? (
          <p className="text-sm text-[var(--nl-text-secondary)]">
            Loading teacher…
          </p>
        ) : !teacher ? (
          <section className="rounded-[2rem] border-2 border-dashed border-[var(--nl-border)] bg-white/70 p-10 text-center">
            <Users
              className="mx-auto h-10 w-10 text-[var(--nl-primary)] opacity-40"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-xl font-extrabold text-[var(--nl-primary)]">
              {copy.notFoundTitle}
            </h2>
            <p className="mt-2 text-base text-[var(--nl-text-secondary)]">
              {copy.notFoundBody}
            </p>
            <Link
              to="/student/teachers"
              className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--nl-primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--nl-primary-hover)]"
            >
              {copy.backToTeachers}
            </Link>
          </section>
        ) : (
          <>
            <TeacherDrawerProfile
              copy={copy}
              teacher={teacher}
              courseCount={courses.length}
              sessionCount={sessions.length}
            />

            <section className="rounded-t-[1.5rem] bg-[var(--nl-olive)]/40 px-0 py-6 sm:py-8">
              <div className="space-y-8">
                <TeacherDetailSessions
                  copy={copy}
                  sessions={sessions}
                  onJoin={joinSession}
                />
                <TeacherDetailCourses copy={copy} courses={courses} />
              </div>
            </section>
          </>
        )}
      </div>
    </NenaLokaPortalShell>
  );
}
