import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { TeacherDirectoryCard } from "@repo/contracts";
import { formatSubject } from "@/lib/i18n-common";
import type { StudentTeachersCopy } from "./strings";

interface TeacherCardProps {
  teacher: TeacherDirectoryCard;
  copy: StudentTeachersCopy;
  courseCount: number;
}

export function TeacherCard({ teacher, copy, courseCount }: TeacherCardProps) {
  const visibleSubjects = teacher.subjects.slice(0, 3);

  return (
    <Link
      to="/student/teachers/$teacherId"
      params={{ teacherId: teacher.id }}
      data-testid={`student-teacher-card-${teacher.id}`}
      className="group flex w-full flex-col overflow-hidden rounded-2xl border border-[var(--nl-border)] bg-white text-left shadow-xs transition-colors hover:border-[var(--nl-primary)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--nl-sage)]">
        {teacher.avatarUrl ? (
          <img
            src={teacher.avatarUrl}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center bg-[linear-gradient(145deg,var(--nl-sage),var(--nl-olive))] text-4xl font-extrabold text-[var(--nl-primary)] sm:text-5xl"
          >
            {teacher.avatarInitials}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="min-w-0 space-y-1">
          <h3 className="truncate text-lg font-extrabold text-[var(--nl-primary)] group-hover:underline">
            {teacher.name}
          </h3>
          <p className="text-sm font-semibold text-[var(--nl-text-secondary)]">
            {copy.courseCount(courseCount)}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {visibleSubjects.length === 0 ? (
            <span className="text-sm text-[var(--nl-text-muted)]">
              {copy.noSubjects}
            </span>
          ) : (
            visibleSubjects.map((subject) => (
              <span
                key={subject}
                className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-2.5 py-1 text-xs font-bold text-[var(--nl-primary)]"
              >
                {formatSubject("en", subject)}
              </span>
            ))
          )}
          {teacher.subjects.length > visibleSubjects.length ? (
            <span className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-2.5 py-1 text-xs font-bold text-[var(--nl-text-muted)]">
              +{teacher.subjects.length - visibleSubjects.length}
            </span>
          ) : null}
        </div>

        <span className="mt-auto inline-flex min-h-12 items-center justify-between gap-2 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-3 text-sm font-bold text-[var(--nl-primary)]">
          {copy.viewProfileBtn}
          <ChevronRight
            className="h-4 w-4 transition group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
