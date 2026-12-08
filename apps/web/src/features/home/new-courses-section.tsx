import { BookOpen, Clock, Play } from "lucide-react";
import { useStudentCatalog } from "@/features/student/use-student-courses";
import { useStudentMe } from "@/features/student/use-student-me";
import { HOME_STRINGS } from "./strings";

interface NewCoursesSectionProps {
  onCourseClick: (id: string) => void;
}

export function NewCoursesSection({ onCourseClick }: NewCoursesSectionProps) {
  const t = HOME_STRINGS;
  const meQuery = useStudentMe();
  const studentGrade = meQuery.data?.grade;
  const studentMedium = meQuery.data?.medium;
  const sectionHeading =
    studentGrade != null
      ? `New for Grade ${studentGrade}`
      : "New for your grade";
  const mediumMap: Record<"si" | "ta" | "en", string> = {
    si: t.mediumSinhala,
    ta: "Tamil Medium",
    en: t.mediumEnglish,
  };
  const catalogQuery = useStudentCatalog({
    grade: studentGrade,
    medium: studentMedium,
    limit: 6,
  });
  const courses = (catalogQuery.data?.data ?? [])
    .slice()
    .sort((a, b) => Number(b.enrolled) - Number(a.enrolled))
    .slice(0, 3);
  const loading = meQuery.isPending || catalogQuery.isLoading;

  return (
    <section aria-labelledby="new-courses-heading" className="space-y-3">
      <h2
        id="new-courses-heading"
        className="text-lg font-bold text-[var(--nl-text-main)] sm:text-xl"
      >
        {sectionHeading}
      </h2>

      {loading ? (
        <p className="text-sm text-[var(--nl-text-secondary)]">Loading…</p>
      ) : courses.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 text-sm text-[var(--nl-text-secondary)]">
          No published courses for this grade yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => onCourseClick(course.id)}
              className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 text-left transition hover:border-[var(--nl-border-selected)] hover:bg-[var(--nl-surface-selected)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--nl-text-muted)]">
                    {course.subject} · {mediumMap[course.medium]}
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-[var(--nl-text-main)]">
                    {course.title}
                  </h3>
                </div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--nl-olive)] text-[var(--nl-primary)]">
                  {course.enrolled ? (
                    <Play className="h-4 w-4" aria-hidden />
                  ) : (
                    <BookOpen className="h-4 w-4" aria-hidden />
                  )}
                </span>
              </div>
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nl-text-secondary)]">
                <Clock className="h-3.5 w-3.5" aria-hidden />
                {course.hoursLabel ?? "Self-paced"}
                {course.enrolled ? " · Enrolled" : ""}
              </p>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
