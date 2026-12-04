import { useState } from "react";
import {
  getStudentLastActiveAt,
  getStudentQuizAttempts,
  useCoursesStore,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { usePrototypeState } from "@/lib/prototype-state";
import { TeacherHomeAlerts } from "./home-alerts";
import { TeacherHomeHero, TeacherHomeNoAccountBanner } from "./home-hero";
import { TeacherDoubtsPanel, TeacherSessionsPanel } from "./home-panels";
import {
  TeacherAiyoSlideBanner,
  TeacherHomeModules,
  TeacherHomeStats,
} from "./home-stats";
import { TEACHER_EXTRA_COPY } from "./schedule-strings";
import { TEACHER_COPY } from "./strings";

const DAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function TeacherStudioHomeScreen() {
  const lang = "en" as "en" | "si" | "ta";
  const setLang = () => {};
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();
  const copy = TEACHER_COPY[lang];
  const extra = TEACHER_EXTRA_COPY[lang];
  const [nowMs] = useState(() => Date.now());

  const pendingDoubts = state.doubts.filter((d) => d.status === "pending");
  const atRiskStudents = store.students.filter((stu) => {
    const attempts = getStudentQuizAttempts(store, stu.id);
    const avg =
      attempts.length > 0
        ? attempts.reduce((a, b) => a + b.score / Math.max(1, b.total), 0) /
          attempts.length
        : 1;
    const latest = getStudentLastActiveAt(store, stu.id);
    const inactiveDays = latest
      ? Math.floor((nowMs - new Date(latest).getTime()) / 86400000)
      : 99;
    return inactiveDays >= 7 || avg < 0.5;
  });

  const activeTeacher = store.teachers.find(
    (t) => t.id === store.activeTeacherId && t.status === "active",
  );
  const tutorSessions = state.teacherLiveSessions
    .filter((session) =>
      activeTeacher ? session.teacherId === activeTeacher.id : true,
    )
    .sort((a, b) => {
      const dayDiff = DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day);
      if (dayDiff !== 0) return dayDiff;
      return a.time.localeCompare(b.time);
    });

  const ownedCourseIds = new Set(
    activeTeacher
      ? store.courses
          .filter((c) => c.teacherId === activeTeacher.id)
          .map((c) => c.id)
      : [],
  );
  const pendingAccessRequests = (store.accessRequests ?? []).filter(
    (r) => r.status === "pending" && ownedCourseIds.has(r.courseId),
  );
  const courseCount = activeTeacher
    ? store.courses.filter((c) => c.teacherId === activeTeacher.id).length
    : 0;

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.homeTitle}
      roleOverride="teacher"
    >
      <div className="space-y-5">
        {!activeTeacher ? <TeacherHomeNoAccountBanner /> : null}

        <TeacherHomeHero
          activeTeacher={activeTeacher}
          tutorBannerBadge={extra.tutorBannerBadge}
          tutorTitleLine={extra.tutorTitleLine}
          tutorSubLine={extra.tutorSubLine}
          quickUploadBtn={extra.quickUploadBtn}
          students={store.students.length}
          doubts={pendingDoubts.length}
          courses={courseCount}
        />

        <TeacherHomeStats
          copy={copy}
          students={store.students.length}
          doubts={pendingDoubts.length}
          courses={courseCount}
        />

        <TeacherHomeAlerts
          lang={lang}
          pendingAccessRequests={pendingAccessRequests}
          atRiskStudents={atRiskStudents}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <TeacherSessionsPanel
            lang={lang}
            sessions={tutorSessions}
            title={extra.upcomingClassesTitle}
            manageLabel={extra.manageScheduleLink}
            emptyLabel={extra.emptyHeading}
          />
          <TeacherDoubtsPanel
            lang={lang}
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
    </SipNenaPortalShell>
  );
}
