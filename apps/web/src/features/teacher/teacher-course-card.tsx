import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, Clock, Copy, ShieldCheck, Trash2 } from "lucide-react";
import {
  enrolledStudentIdsForCourse,
  getCourseStatusCounts,
  pickLocalized,
  useCoursesStore,
  type Course,
  type Medium,
} from "@/data/courses";
import {
  formatGrade,
  formatMedium,
  formatSubject,
  TERM_NAME_MAP,
} from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";
import type { TeacherCourseCopy } from "./course-strings";

interface TeacherCourseCardProps {
  lang: AppLanguage;
  copy: TeacherCourseCopy;
  course: Course;
  pendingCount?: number;
  onDuplicate: (course: Course, medium: Medium) => void;
  onDelete: (course: Course) => void;
}

export function TeacherCourseCard({
  lang,
  copy,
  course,
  pendingCount = 0,
  onDuplicate,
  onDelete,
}: TeacherCourseCardProps) {
  const extra = BUILDER_EXTRA_COPY[lang];
  const { store } = useCoursesStore();
  const counts = getCourseStatusCounts(store, course.id);
  const accessCount = enrolledStudentIdsForCourse(store, course.id).length;
  const [dupOpen, setDupOpen] = useState(false);
  const [dupMedium, setDupMedium] = useState<Medium>(course.medium);

  const termKey =
    course.term === 1 ? "Term 1" : course.term === 3 ? "Term 3" : "Term 2";
  const statusLabel =
    course.status === "published"
      ? extra.statusPublished
      : course.status === "scheduled"
        ? extra.statusScheduled
        : extra.statusDraft;
  const statusBadgeCls =
    course.status === "published"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : course.status === "scheduled"
        ? "border-sky-200 bg-sky-50 text-sky-800"
        : "border-slate-200 bg-slate-100 text-slate-700";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs transition hover:border-[var(--sn-border-selected)]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadgeCls}`}
            >
              {statusLabel}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                course.visibility === "assigned"
                  ? "border-violet-200 bg-violet-50 text-violet-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {course.visibility === "assigned" ? "Assigned only" : "Public"}
            </span>
          </div>
          {pendingCount > 0 ? (
            <Link
              to="/teacher/courses/$courseId/students"
              params={{ courseId: course.id }}
              className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <Clock className="h-3 w-3" />
              <span>{pendingCount} pending</span>
            </Link>
          ) : (
            <span className="text-xs font-semibold text-[var(--sn-text-muted)]">
              {copy.freeLabel}
            </span>
          )}
        </div>

        {course.coverImageUrl ? (
          <Link
            to="/teacher/courses/$courseId"
            params={{ courseId: course.id }}
            className="mb-3.5 block overflow-hidden rounded-xl border border-[var(--sn-border)]"
          >
            <img
              src={course.coverImageUrl}
              alt=""
              className="aspect-[16/9] h-auto w-full object-cover"
            />
          </Link>
        ) : null}

        <Link
          to="/teacher/courses/$courseId"
          params={{ courseId: course.id }}
          className="block text-lg font-extrabold leading-snug text-[var(--sn-primary)] hover:underline"
        >
          {pickLocalized(course.title, lang)}
        </Link>
        <p className="mt-1.5 text-sm text-[var(--sn-text-muted)]">
          {formatGrade(lang, course.grade)} ·{" "}
          {formatSubject(lang, course.subject)} ·{" "}
          {formatMedium(lang, course.medium)} · {TERM_NAME_MAP[termKey][lang]}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--sn-surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--sn-text-main)]">
            <BookOpen className="h-3.5 w-3.5 text-[var(--sn-primary)]" />
            <span>
              {counts.unitCount} units · {counts.totalLessons}{" "}
              {copy.lessonCountLabel}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{accessCount} approved</span>
          </span>
        </div>
      </div>

      {dupOpen ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-3">
          <label className="text-xs font-bold text-[var(--sn-text-main)]">
            {extra.duplicateMediumPrompt}:
          </label>
          <select
            value={dupMedium}
            onChange={(e) => setDupMedium(e.target.value as Medium)}
            className="min-h-10 rounded-lg border border-[var(--sn-border)] bg-[var(--sn-surface)] px-2 text-xs font-bold"
          >
            {(["si", "ta", "en"] as const).map((m) => (
              <option key={m} value={m}>
                {formatMedium(lang, m)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setDupOpen(false);
              onDuplicate(course, dupMedium);
            }}
            className="min-h-10 rounded-lg bg-[var(--sn-primary)] px-3 text-xs font-bold text-white"
          >
            {extra.duplicateCourseBtn}
          </button>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--sn-border)] pt-4">
        <Link
          to="/teacher/courses/$courseId"
          params={{ courseId: course.id }}
          className="inline-flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-[var(--sn-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--sn-primary-hover)]"
        >
          {copy.editCurriculumBtn} Course
        </Link>
        <Link
          to="/teacher/courses/$courseId/students"
          params={{ courseId: course.id }}
          aria-label="Manage students"
          className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition ${
            pendingCount > 0
              ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
              : "border-[var(--sn-border)] text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Students</span>
        </Link>
        <button
          type="button"
          onClick={() => setDupOpen((v) => !v)}
          aria-label={extra.duplicateCourseBtn}
          title={extra.duplicateCourseBtn}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--sn-border)] text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
        >
          <Copy className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(course)}
          aria-label={copy.deleteCourseBtn}
          title={copy.deleteCourseBtn}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--sn-border)] text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
