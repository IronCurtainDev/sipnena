import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  AlertCircle,
  BookOpenCheck,
  Calendar,
  CalendarClock,
  Clock,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { WEEKLY_TIMETABLE } from "@/features/live-schedule/mock-data";
import { DAY_LABELS } from "@/features/live-schedule/strings";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import {
  formatGrade,
  formatGradeShort,
  formatMedium,
  formatSubject,
} from "@/lib/i18n-common";
import { usePrototypeState } from "@/lib/prototype-state";
import { PARENT_COPY } from "./strings";

export function ParentDashboardScreen() {
  const { studentId } = useParams({ strict: false });
  const navigate = useNavigate();
  const [lang, setLang] = useSipNenaLanguage();
  const { state, update } = usePrototypeState();
  const { store } = useCoursesStore();
  const copy = PARENT_COPY[lang];

  const selectedId = studentId ?? state.activeChildId;
  const student =
    store.students.find((s) => s.id === selectedId) ?? store.students[0];

  const handleSelectChild = (childId: string) => {
    update((prev) => ({ ...prev, activeChildId: childId }));
    void navigate({
      to: "/parent/child/$studentId",
      params: { studentId: childId },
    });
  };

  if (!student) {
    return (
      <SipNenaPortalShell
        lang={lang}
        onLanguageChange={setLang}
        title={copy.pageTitle}
        roleOverride="parent"
      >
        <section className="rounded-3xl bg-[#0F2744] p-6 text-white shadow-sm">
          <span className="rounded-full bg-sky-400/20 px-3 py-1 text-xs font-extrabold text-sky-200">
            {copy.guardianBadge}
          </span>
          <h2 className="mt-2 text-lg font-extrabold sm:text-xl">
            {copy.guardianGreeting}
          </h2>
          <p className="mt-1 text-xs text-sky-100/85">{copy.guardianSub}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/courses"
              className="inline-flex items-center rounded-2xl bg-sky-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-300"
            >
              Browse Free Courses
            </Link>
            <Link
              to="/schedule"
              className="inline-flex items-center rounded-2xl border border-white/25 px-4 py-2 text-xs font-bold text-white"
            >
              {copy.fullTimetableLink}
            </Link>
          </div>
        </section>
      </SipNenaPortalShell>
    );
  }

  const enrollments = store.enrollments.filter(
    (e) => e.studentId === student.id,
  );
  const completedLessonsCount = store.progress.filter(
    (p) => p.studentId === student.id && p.status === "completed",
  ).length;
  const submissions = store.submissions.filter(
    (s) => s.studentId === student.id,
  );

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.pageTitle}
      roleOverride="parent"
    >
      <section className="rounded-3xl bg-[#0F2744] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-full bg-sky-400/20 px-3 py-1 text-xs font-extrabold text-sky-200">
              {copy.guardianBadge}
            </span>
            <h2 className="mt-2 text-lg font-extrabold sm:text-xl">
              {copy.guardianGreeting}
            </h2>
            <p className="mt-0.5 text-xs text-sky-100/85">{copy.guardianSub}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {store.students.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectChild(c.id)}
                className={`rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
                  c.id === student.id
                    ? "bg-sky-400 text-slate-950 shadow-xs"
                    : "border border-sky-300/35 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {c.name.split(" ")[0] ?? c.id} (
                {formatGradeShort(lang, c.grade)})
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/10 px-4 py-2.5 text-xs">
          <span className="font-extrabold">
            {student.name} • {formatGrade(lang, student.grade)}
            {student.grade >= 10 ? copy.olBadge : ""}
          </span>
          <span className="text-sky-100">
            {formatMedium(lang, student.medium)}
          </span>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-sky-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--sn-text-muted)]">
            <Clock className="h-4 w-4 text-[#0F2744]" />
            <span>Enrolled Courses</span>
          </div>
          <p className="mt-2 text-2xl font-black text-[var(--sn-text-main)]">
            {enrollments.length}
          </p>
        </div>
        <div className="rounded-3xl border border-sky-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--sn-text-muted)]">
            <BookOpenCheck className="h-4 w-4 text-emerald-700" />
            <span>{copy.lessonsCompleted}</span>
          </div>
          <p className="mt-2 text-2xl font-black text-emerald-700">
            {completedLessonsCount}
          </p>
        </div>
        <div className="rounded-3xl border border-sky-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--sn-text-muted)]">
            <UserCheck className="h-4 w-4 text-[#0F2744]" />
            <span>Submissions</span>
          </div>
          <p className="mt-2 text-2xl font-black text-[var(--sn-text-main)]">
            {submissions.length}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-3xl border border-sky-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[var(--sn-text-main)]">
              <TrendingUp className="h-4 w-4 text-[#0F2744]" />
              <span>{copy.recentQuizScores}</span>
            </h3>
            <Link
              to="/progress"
              className="text-xs font-bold text-[#0F2744] hover:underline"
            >
              View Progress →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-2xl border border-slate-100 bg-sky-50/40 p-3.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-[var(--sn-text-main)]">
                    {sub.lessonId}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-800">
                    {sub.score !== undefined
                      ? `${sub.score}/${sub.maxScore}`
                      : "Submitted"}
                  </span>
                </div>
                {sub.score !== undefined && sub.maxScore > 0 && (
                  <div className="mt-2">
                    <ProgressBar
                      value={Math.round((sub.score / sub.maxScore) * 100)}
                      label={sub.lessonId}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-sky-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-[var(--sn-text-main)]">
                <Calendar className="h-4 w-4 text-[#0F2744]" />
                <span>{copy.timetableHeading}</span>
              </h3>
              <Link
                to="/schedule"
                className="text-xs font-bold text-[#0F2744] hover:underline"
              >
                {copy.fullTimetableLink}
              </Link>
            </div>
            <div className="mt-2.5 space-y-2 text-xs">
              {WEEKLY_TIMETABLE.slice(0, 2).map((slot) => (
                <div
                  key={slot.id}
                  className="flex justify-between gap-2 rounded-xl bg-sky-50/70 px-3 py-2"
                >
                  <span className="font-bold text-[#0F2744]">
                    {DAY_LABELS[slot.day][lang]} • {slot.time}
                  </span>
                  <span className="truncate text-[var(--sn-text-secondary)]">
                    {formatSubject(lang, slot.subject)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-[#0F2744] p-5 text-white shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Tuition Class Access
            </p>
            <h3 className="mt-1 text-base font-extrabold">
              100% Free for Class Students
            </h3>
            <p className="mt-1 text-xs text-sky-100/85">
              All teacher-created courses and materials are free for students in
              this class.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/courses"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-sky-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-sky-300"
              >
                <AlertCircle className="h-4 w-4" />
                <span>View Courses</span>
              </Link>
              <Link
                to="/help"
                className="inline-flex items-center justify-center rounded-2xl border border-white/25 px-3.5 py-2.5 text-xs font-bold text-white"
              >
                <CalendarClock className="mr-1.5 h-3.5 w-3.5" />
                <span>Help</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </SipNenaPortalShell>
  );
}
