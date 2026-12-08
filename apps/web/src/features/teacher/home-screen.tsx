import { useMemo } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import type { CourseAccessRequest } from "@repo/contracts";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { listOwnCourses } from "./api-courses";
import {
  listCourseAccessRequests,
  listCourseEnrollments,
} from "./api-courses-ops";
import {
  listCourseDoubts,
  listCourseLiveSessions,
} from "./api-courses-learning";
import type { PrototypeDoubt } from "@/lib/prototype-seed";
import { TeacherHomeAlerts } from "./home-alerts";
import { TeacherHomeHero, TeacherHomeNoAccountBanner } from "./home-hero";
import { TeacherDoubtsPanel, TeacherSessionsPanel } from "./home-panels";
import {
  doubtToPanel,
  liveToPanelSession,
  teacherFromMe,
} from "./home-screen-mappers";
import {
  TeacherAiyoSlideBanner,
  TeacherHomeModules,
  TeacherHomeStats,
} from "./home-stats";
import { TEACHER_EXTRA_COPY } from "./schedule-strings";
import { TEACHER_COPY } from "./strings";
import { teacherKeys } from "./teacher-query-keys";
import { useTeacherMe } from "./use-teacher-me";

const DOUBT_COURSE_LIMIT = 5;

export function TeacherStudioHomeScreen() {
  const copy = TEACHER_COPY;
  const extra = TEACHER_EXTRA_COPY;
  const me = useTeacherMe();
  const activeTeacher =
    me.data?.status === "active" ? teacherFromMe(me.data) : undefined;

  const coursesQuery = useQuery({
    queryKey: teacherKeys.courses(),
    queryFn: () => listOwnCourses({ limit: 50 }),
    enabled: Boolean(activeTeacher),
  });
  const ownedCourses = coursesQuery.data?.data ?? [];
  const doubtCourses = ownedCourses.slice(0, DOUBT_COURSE_LIMIT);

  const sessionsQuery = useQuery({
    queryKey: teacherKeys.liveSessions(),
    queryFn: () => listCourseLiveSessions(null, { limit: 20 }),
    enabled: Boolean(activeTeacher),
  });

  const enrollmentQueries = useQueries({
    queries: ownedCourses.map((course) => ({
      queryKey: teacherKeys.enrollments(course.id),
      queryFn: () => listCourseEnrollments(course.id),
      enabled: Boolean(activeTeacher),
    })),
  });

  const accessQueries = useQueries({
    queries: ownedCourses.map((course) => ({
      queryKey: teacherKeys.accessRequests(course.id),
      queryFn: () => listCourseAccessRequests(course.id),
      enabled: Boolean(activeTeacher),
    })),
  });

  const doubtQueries = useQueries({
    queries: doubtCourses.map((course) => ({
      queryKey: teacherKeys.doubts(course.id),
      queryFn: () => listCourseDoubts(course.id, { limit: 30 }),
      enabled: Boolean(activeTeacher),
    })),
  });

  const studentCount = useMemo(() => {
    const ids = new Set<string>();
    for (const row of enrollmentQueries) {
      for (const item of row.data?.data ?? []) ids.add(item.studentUserId);
    }
    return ids.size;
  }, [enrollmentQueries]);

  const pendingAccessRequests = useMemo(() => {
    const rows: CourseAccessRequest[] = [];
    for (const row of accessQueries) {
      for (const item of row.data?.data ?? []) {
        if (item.status === "pending") rows.push(item);
      }
    }
    return rows;
  }, [accessQueries]);

  const courseById = useMemo(
    () => new Map(ownedCourses.map((c) => [c.id, c])),
    [ownedCourses],
  );

  const pendingDoubts = useMemo((): PrototypeDoubt[] => {
    const rows: PrototypeDoubt[] = [];
    doubtCourses.forEach((course, index) => {
      for (const doubt of doubtQueries[index]?.data?.data ?? []) {
        if (!doubt.replyBody) {
          rows.push(doubtToPanel(doubt, courseById.get(doubt.courseId)));
        }
      }
    });
    return rows;
  }, [courseById, doubtCourses, doubtQueries]);

  const tutorSessions = useMemo(
    () =>
      (sessionsQuery.data?.data ?? [])
        .map(liveToPanelSession)
        .sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`)),
    [sessionsQuery.data?.data],
  );

  return (
    <NenaLokaPortalShell title={copy.homeTitle} roleOverride="teacher">
      <div className="space-y-5">
        {!activeTeacher ? <TeacherHomeNoAccountBanner /> : null}

        <TeacherHomeHero
          activeTeacher={activeTeacher}
          tutorBannerBadge={extra.tutorBannerBadge}
          tutorTitleLine={extra.tutorTitleLine}
          tutorSubLine={extra.tutorSubLine}
          quickUploadBtn={extra.quickUploadBtn}
          students={studentCount}
          doubts={pendingDoubts.length}
          courses={ownedCourses.length}
        />

        <TeacherHomeStats
          copy={copy}
          students={studentCount}
          doubts={pendingDoubts.length}
          courses={ownedCourses.length}
        />

        <TeacherHomeAlerts
          pendingAccessRequests={pendingAccessRequests.map((r) => ({
            id: r.id,
            courseId: r.courseId,
            studentId: r.studentUserId,
            studentName: r.studentName,
            status: r.status,
            requestedAt: r.requestedAt,
            decidedAt: r.decidedAt ?? undefined,
          }))}
          atRiskStudents={[]}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <TeacherSessionsPanel
            sessions={tutorSessions}
            title={extra.upcomingClassesTitle}
            manageLabel={extra.manageScheduleLink}
            emptyLabel={extra.emptyHeading}
          />
          <TeacherDoubtsPanel
            doubts={pendingDoubts}
            title={extra.pendingInboxTitle}
            viewAllLabel={extra.viewAllDoubtsLink}
            emptyLabel={extra.noPendingDoubts}
            answerLabel={extra.answerNowBtn}
          />
        </div>

        <TeacherAiyoSlideBanner />

        <TeacherHomeModules copy={copy} />
      </div>
    </NenaLokaPortalShell>
  );
}
