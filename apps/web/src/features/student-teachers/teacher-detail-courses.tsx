import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight, SearchX } from "lucide-react";
import type { CourseCatalogItem } from "@repo/contracts";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import type { StudentTeachersCopy } from "./strings";

interface TeacherDetailCoursesProps {
  copy: StudentTeachersCopy;
  courses: CourseCatalogItem[];
}

export function TeacherDetailCourses({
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
        <div>
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
            <BookOpen
              className="h-5 w-5 text-[var(--nl-primary)]"
              aria-hidden="true"
            />
            {copy.coursesLabel}
          </h3>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)] sm:text-base">
            {copy.coursesSub}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {courses.length > 0 ? (
            <span className="text-sm font-semibold text-[var(--nl-text-secondary)]">
              {copy.courseCount(filteredCourses.length)}
            </span>
          ) : null}
          {subjectOptions.length > 1 ? (
            <label className="block min-w-[12rem]">
              <span className="sr-only">{copy.courseFilterLabel}</span>
              <select
                value={subjectFilter}
                onChange={(event) => setSubjectFilter(event.target.value)}
                data-testid="student-teacher-course-filter"
                className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] bg-white px-3 text-sm font-semibold text-[var(--nl-text-main)]"
              >
                <option value="all">{copy.allSubjects}</option>
                {subjectOptions.map((subject) => (
                  <option key={subject} value={subject}>
                    {formatSubject("en", subject)}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      </div>

      {courses.length === 0 || filteredCourses.length === 0 ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-[var(--nl-border)] bg-white/70 p-8 text-center">
          <SearchX
            className="mx-auto h-9 w-9 text-[var(--nl-primary)] opacity-40"
            aria-hidden="true"
          />
          <p className="mt-3 text-base font-semibold text-[var(--nl-text-secondary)]">
            {copy.noCourses}
          </p>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <li key={course.id}>
              <Link
                to="/student/courses/$courseId"
                params={{ courseId: course.id }}
                className="group flex h-full items-center gap-3 rounded-2xl border border-[var(--nl-border)] bg-white p-4 shadow-xs transition-colors hover:border-[var(--nl-primary)] sm:p-5"
              >
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-olive)] text-[var(--nl-primary)]"
                >
                  <BookOpen className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-extrabold text-[var(--nl-text-main)] group-hover:underline">
                    {course.title}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-[var(--nl-text-secondary)]">
                    {formatSubject("en", course.subject)} ·{" "}
                    {formatGrade("en", course.grade)}
                  </p>
                </div>
                <span className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-3 text-sm font-bold text-[var(--nl-primary)]">
                  {copy.openCourseBtn}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
