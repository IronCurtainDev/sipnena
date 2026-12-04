import { Link } from "@tanstack/react-router";
import type { TeacherAccount } from "@/data/courses";
import {
  ArrowUpRight,
  GraduationCap,
  Library,
  MessageCircleQuestion,
  Plus,
  Sparkles,
  UserRound,
} from "lucide-react";

interface TeacherHomeHeroProps {
  activeTeacher: TeacherAccount | null | undefined;
  tutorBannerBadge: string;
  tutorTitleLine: string;
  tutorSubLine: string;
  quickUploadBtn: string;
  students: number;
  doubts: number;
  courses: number;
}

export function TeacherHomeNoAccountBanner() {
  return (
    <section
      className="relative overflow-hidden rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8"
      data-testid="teacher-home-no-account"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full bg-amber-200/60 blur-3xl"
      />
      <div className="relative max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white/70 px-3 py-1 text-xs font-bold tracking-wide text-amber-900 uppercase">
          <UserRound className="size-3.5" aria-hidden />
          Account setup needed
        </span>
        <h2 className="mt-4 text-2xl font-extrabold text-amber-950">
          Ask admin to create a teacher account
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-amber-900/80">
          After an admin adds you under Teachers with an email and password,
          sign in on the login page to create courses.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded-xl bg-amber-900 px-4 text-sm font-bold text-amber-50 transition-colors hover:bg-amber-950"
          >
            Sign in
          </Link>
          <Link
            to="/admin/teachers"
            className="inline-flex min-h-11 items-center rounded-xl border border-amber-800/30 bg-white/70 px-4 text-sm font-bold text-amber-950 transition-colors hover:bg-white"
          >
            Open admin teachers
          </Link>
        </div>
      </div>
    </section>
  );
}

function HeroMetric({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof GraduationCap;
  value: number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 backdrop-blur-sm">
      <span className="flex size-8 items-center justify-center rounded-xl bg-white/10 text-[var(--sn-primary-soft)]">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className="text-lg leading-none font-black text-white">
          {value}
        </span>
        <span className="text-xs font-semibold text-white/60">{label}</span>
      </span>
    </div>
  );
}

export function TeacherHomeHero({
  activeTeacher,
  tutorBannerBadge,
  tutorTitleLine,
  tutorSubLine,
  quickUploadBtn,
  students,
  doubts,
  courses,
}: TeacherHomeHeroProps) {
  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#052e25] p-5 text-white shadow-[0_30px_60px_-40px_rgba(1,71,46,0.9)] sm:p-7 lg:p-9">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgba(204,213,174,0.22),transparent_42%),radial-gradient(circle_at_0%_100%,rgba(45,212,191,0.16),transparent_40%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full border-[28px] border-white/[0.05]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-10 right-24 size-4 rounded-full bg-[var(--sn-primary-soft)]/60 blur-[1px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      <div className="relative flex flex-col gap-7 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold tracking-wide uppercase backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-[var(--sn-primary-soft)]" />
            {tutorBannerBadge}
          </span>

          <h2 className="mt-4 text-3xl leading-tight font-black tracking-tight sm:text-4xl">
            {activeTeacher ? (
              <>
                <span className="block text-sm font-semibold tracking-wide text-[var(--sn-primary-soft)] uppercase">
                  Welcome back
                </span>
                {activeTeacher.name}
              </>
            ) : (
              tutorTitleLine
            )}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
            {tutorSubLine}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <HeroMetric
              icon={GraduationCap}
              value={students}
              label="students"
            />
            <HeroMetric
              icon={MessageCircleQuestion}
              value={doubts}
              label="pending"
            />
            <HeroMetric icon={Library} value={courses} label="courses" />
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Link
            to="/teacher/courses"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--sn-primary-soft)] px-5 text-sm font-black text-[#052e25] shadow-[0_16px_30px_-16px_rgba(204,213,174,0.9)] transition-transform hover:brightness-105 active:scale-[0.98]"
          >
            <Plus className="size-4" aria-hidden />
            {quickUploadBtn.replace(/^\+\s*/, "")}
          </Link>
          <Link
            to="/aiyoquiz/studio"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/15"
          >
            <Sparkles className="size-4 text-[#ffd0e4]" aria-hidden />
            AiyoSlide Studio
            <ArrowUpRight className="size-3.5 text-white/50" aria-hidden />
          </Link>
          <Link
            to="/teacher/profile"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <UserRound className="size-4" aria-hidden />
            Profile
          </Link>
        </div>
      </div>
    </section>
  );
}
