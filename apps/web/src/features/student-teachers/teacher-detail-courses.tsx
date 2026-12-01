import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";
import { pickLocalized, type Course } from "@/data/courses";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { StudentTeachersCopy } from "./strings";

interface TeacherDetailCoursesProps {
  lang: AppLanguage;
  copy: StudentTeachersCopy;
  courses: Course[];
}

export function TeacherDetailCourses({
  lang,
  copy,
  courses,
}: TeacherDetailCoursesProps) {
  const [subjectFilter, setSubjectFilter] = useState("all");

  const subjectOptions = useMemo(() => {
    const set = new Set(courses.map((course) => course.subject));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (subjectFilter === "all") return courses;
    return courses.filter((course) => course.subject === subjectFilter);
  }, [courses, subjectFilter]);

  return (
    <section data-testid="student-teacher-courses" className="w-full">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--sn-text-main)]">
            <BookOpen className="h-4 w-4 text-[var(--sn-primary)]" />
            {copy.coursesLabel}
          </h3>
          {courses.length > 0 ? (
            <span className="text-xs font-semibold text-[var(--sn-text-secondary)]">
              {copy.courseCount(filteredCourses.length)}
            </span>
          ) : null}
        </div>
        {subjectOptions.length > 1 ? (
          <label className="block min-w-[12rem]">
            <span className="sr-only">{copy.courseFilterLabel}</span>
            <select
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
              data-testid="student-teacher-course-filter"
              className="w-full rounded-xl border border-[var(--sn-border)] bg-white px-3 py-2.5 text-sm font-semibold text-[var(--sn-text-main)]"
            >
              <option value="all">{copy.allSubjects}</option>
              {subjectOptions.map((subject) => (
                <option key={subject} value={subject}>
                  {formatSubject(lang, subject)}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {courses.length === 0 || filteredCourses.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--sn-text-secondary)]">
          {copy.noCourses}
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <li
              key={course.id}
              className="flex items-center gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)]/50 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-[var(--sn-text-main)]">
                  {pickLocalized(course.title, lang)}
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-[var(--sn-text-secondary)]">
                  {formatSubject(lang, course.subject)} ·{" "}
                  {formatGrade(lang, course.grade)}
                </p>
              </div>
              <Link
                to="/courses/$courseId"
                params={{ courseId: course.id }}
                className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-[var(--sn-border)] bg-white px-3 text-xs font-bold text-[var(--sn-primary)]"
              >
                {copy.openCourseBtn}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
