import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ClipboardList,
  Library,
  MessageCircleQuestion,
  Sparkles,
  Users,
} from "lucide-react";
import type { TeacherCopy } from "./strings";

type StatCardProps = {
  to: string;
  icon: typeof Users;
  label: string;
  value: number;
  sub: string;
  linkLabel: string;
  tone: "mint" | "amber" | "sky";
};

const STAT_TONES = {
  mint: {
    card: "border-emerald-200/80 bg-[linear-gradient(150deg,#ffffff_35%,#ecfdf5)]",
    icon: "bg-emerald-100 text-emerald-800 ring-emerald-200/70",
    value: "text-emerald-950",
    link: "text-emerald-800",
  },
  amber: {
    card: "border-amber-200/80 bg-[linear-gradient(150deg,#ffffff_35%,#fffbeb)]",
    icon: "bg-amber-100 text-amber-800 ring-amber-200/70",
    value: "text-amber-950",
    link: "text-amber-800",
  },
  sky: {
    card: "border-sky-200/80 bg-[linear-gradient(150deg,#ffffff_35%,#f0f9ff)]",
    icon: "bg-sky-100 text-sky-800 ring-sky-200/70",
    value: "text-sky-950",
    link: "text-sky-800",
  },
} as const;

function StatCard({
  to,
  icon: Icon,
  label,
  value,
  sub,
  linkLabel,
  tone,
}: StatCardProps) {
  const styles = STAT_TONES[tone];
  return (
    <Link
      to={to}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border p-5 shadow-[0_1px_2px_rgba(1,71,46,0.05)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_45px_-32px_rgba(1,71,46,0.45)] ${styles.card}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`flex size-10 items-center justify-center rounded-2xl ring-1 ${styles.icon}`}
        >
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="flex size-8 items-center justify-center rounded-full border border-white bg-white/70 text-[var(--nl-text-muted)] transition-colors group-hover:border-[var(--nl-primary)]/20 group-hover:text-[var(--nl-primary)]">
          <ArrowUpRight className="size-4" aria-hidden />
        </span>
      </div>
      <p className={`mt-4 text-4xl leading-none font-black ${styles.value}`}>
        {value}
      </p>
      <p className="mt-1 text-xs font-bold tracking-wide text-[var(--nl-text-muted)] uppercase">
        {label}
      </p>
      <p className="mt-3 text-xs leading-relaxed font-semibold text-[var(--nl-text-secondary)]">
        {sub}
      </p>
      <span
        className={`mt-3 inline-flex items-center gap-1 text-xs font-bold ${styles.link}`}
      >
        {linkLabel}
      </span>
    </Link>
  );
}

export function TeacherHomeStats({
  copy,
  students,
  doubts,
  courses,
}: {
  copy: TeacherCopy;
  students: number;
  doubts: number;
  courses: number;
}) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        to="/teacher/students"
        icon={Users}
        label={copy.activeStudentsLabel}
        value={students}
        sub={copy.activeStudentsSub}
        linkLabel="View learners"
        tone="mint"
      />
      <StatCard
        to="/teacher/doubts"
        icon={MessageCircleQuestion}
        label={copy.pendingDoubtsLabel}
        value={doubts}
        sub={
          doubts > 0
            ? "Students are waiting for a verified answer."
            : "Nothing waiting — the queue is clear."
        }
        linkLabel={copy.replyQueueLink.replace(/\s*→$/, "")}
        tone="amber"
      />
      <StatCard
        to="/teacher/courses"
        icon={Library}
        label={copy.uploadedLessonsLabel}
        value={courses}
        sub="Lessons, tutes, and quizzes organised by term."
        linkLabel={copy.uploadLessonLink.replace(/\s*→$/, "")}
        tone="sky"
      />
    </section>
  );
}

const MODULES = [
  {
    to: "/teacher/courses",
    icon: Library,
    titleKey: "modLessonsTitle",
    descKey: "modLessonsDesc",
    accent: "from-emerald-500/15 to-transparent",
    iconCls: "bg-emerald-50 text-emerald-800 ring-emerald-100",
  },
  {
    to: "/teacher/quizzes",
    icon: ClipboardList,
    titleKey: "modQuizTitle",
    descKey: "modQuizDesc",
    accent: "from-sky-500/15 to-transparent",
    iconCls: "bg-sky-50 text-sky-800 ring-sky-100",
  },
  {
    to: "/teacher/doubts",
    icon: MessageCircleQuestion,
    titleKey: "modDoubtsTitle",
    descKey: "modDoubtsDesc",
    accent: "from-amber-500/15 to-transparent",
    iconCls: "bg-amber-50 text-amber-800 ring-amber-100",
  },
] as const;

export function TeacherHomeModules({ copy }: { copy: TeacherCopy }) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {MODULES.map(({ to, icon: Icon, titleKey, descKey, accent, iconCls }) => (
        <Link
          key={to}
          to={to}
          className="group relative overflow-hidden rounded-3xl border border-[var(--nl-border)] bg-white p-5 shadow-[0_1px_2px_rgba(1,71,46,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--nl-primary)]/25 hover:shadow-[0_24px_45px_-32px_rgba(1,71,46,0.45)]"
        >
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent}`}
          />
          <div className="relative">
            <div className="flex items-start justify-between">
              <span
                className={`flex size-11 items-center justify-center rounded-2xl ring-1 ${iconCls}`}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              <ArrowUpRight className="size-4 text-[var(--nl-text-muted)] opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <h3 className="mt-4 text-base font-extrabold text-[var(--nl-text-main)]">
              {copy[titleKey]}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--nl-text-secondary)]">
              {copy[descKey]}
            </p>
          </div>
        </Link>
      ))}
    </section>
  );
}

export function TeacherAiyoSlideBanner() {
  return (
    <Link
      to="/aiyoquiz/studio"
      className="group relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl bg-[#17151a] p-5 text-white shadow-[0_24px_50px_-34px_rgba(23,21,26,0.9)] transition-transform hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_0%,rgba(255,45,120,0.35),transparent_45%),radial-gradient(circle_at_95%_100%,rgba(255,183,3,0.16),transparent_40%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -bottom-16 size-48 rounded-full border-[22px] border-white/[0.05]"
      />
      <div className="relative flex items-start gap-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--as-pink)]/15 text-[#ffd0e4] ring-1 ring-[var(--as-pink)]/30">
          <Sparkles className="size-6" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#ffd0e4] uppercase">
            AiyoSlide
          </p>
          <h3 className="mt-1 text-lg font-black">
            Run a live quiz the whole class can see
          </h3>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-white/60">
            Build, project, and host an interactive quiz with a join code and
            live leaderboard.
          </p>
        </div>
      </div>
      <span className="relative inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--as-pink)] px-5 text-sm font-bold text-white shadow-[0_14px_28px_-16px_rgba(255,45,120,0.9)] transition-colors group-hover:bg-[#e62068]">
        Open Studio
        <ArrowUpRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}
