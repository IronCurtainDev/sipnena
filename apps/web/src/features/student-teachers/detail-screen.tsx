import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { useOptionalRouteParam } from "@/lib/route-params";
import {
  usePrototypeState,
  type TeacherLiveSession,
} from "@/lib/prototype-state";
import { STUDENT_TEACHERS_COPY } from "./strings";
import { TeacherDetailCourses } from "./teacher-detail-courses";
import { TeacherDetailSessions } from "./teacher-detail-sessions";
import { TeacherDrawerProfile } from "./teacher-drawer-profile";

export function StudentTeacherDetailScreen() {
  const teacherId = useOptionalRouteParam("teacherId");
  const [lang, setLang] = useSipNenaLanguage();
  const { store } = useCoursesStore();
  const { state } = usePrototypeState();
  const { toast, showToast } = useToastMessage();
  const copy = STUDENT_TEACHERS_COPY[lang];

  const teacher = store.teachers.find(
    (item) => item.id === teacherId && item.status === "active",
  );
  const courses = teacher
    ? store.courses.filter((course) => course.teacherId === teacher.id)
    : [];
  const sessions = teacher
    ? state.teacherLiveSessions.filter(
        (session) => session.teacherId === teacher.id,
      )
    : [];

  const joinSession = (session: TeacherLiveSession) => {
    if (!session.meetingUrl) {
      showToast(copy.meetingMissing);
      return;
    }
    window.open(session.meetingUrl, "_blank", "noopener,noreferrer");
    showToast(copy.meetingOpened);
  };

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={teacher?.name ?? copy.pageTitle}
      toastMessage={toast}
    >
      <div className="w-full space-y-6">
        <Link
          to="/teachers"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--sn-primary)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {copy.backToTeachers}
        </Link>

        {!teacher ? (
          <section className="rounded-[2rem] border-2 border-dashed border-[var(--sn-border)] bg-white p-10 text-center">
            <h2 className="text-xl font-extrabold text-[var(--sn-primary)]">
              {copy.notFoundTitle}
            </h2>
            <p className="mt-2 text-base text-[var(--sn-text-secondary)]">
              {copy.notFoundBody}
            </p>
          </section>
        ) : (
          <>
            <TeacherDrawerProfile lang={lang} copy={copy} teacher={teacher} />
            <TeacherDetailSessions
              lang={lang}
              copy={copy}
              sessions={sessions}
              onJoin={joinSession}
            />
            <TeacherDetailCourses
              lang={lang}
              copy={copy}
              courses={courses}
            />
          </>
        )}
      </div>
    </SipNenaPortalShell>
  );
}
