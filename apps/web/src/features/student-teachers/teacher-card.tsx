import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { TeacherAvatarBadge } from "@/components/ui/teacher-avatar-badge";
import type { TeacherAccount } from "@/data/courses";
import type { StudentTeachersCopy } from "./strings";

interface TeacherCardProps {
  teacher: TeacherAccount;
  copy: StudentTeachersCopy;
  courseCount: number;
  sessionCount: number;
}

export function TeacherCard({
  teacher,
  copy,
  courseCount,
  sessionCount,
}: TeacherCardProps) {
  const visibleSubjects = teacher.subjects.slice(0, 3);

  return (
    <Link
      to="/student/teachers/$teacherId"
      params={{ teacherId: teacher.id }}
      data-testid={`student-teacher-card-${teacher.id}`}
      className="group flex w-full items-center gap-4 rounded-2xl border border-[var(--sn-border)] bg-white p-4 text-left transition-colors hover:border-[var(--sn-primary)]"
    >
      <TeacherAvatarBadge
        name={teacher.name}
        avatarInitials={teacher.avatarInitials}
        avatarUrl={teacher.avatarUrl}
        className="h-14 w-14 bg-[var(--sn-sage)] text-lg font-extrabold text-[var(--sn-primary)]"
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-extrabold text-[var(--sn-primary)] group-hover:underline">
          {teacher.name}
        </h3>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {visibleSubjects.length === 0 ? (
            <span className="text-xs text-[var(--sn-text-muted)]">
              {copy.noSubjects}
            </span>
          ) : (
            visibleSubjects.map((subject) => (
              <span
                key={subject}
                className="rounded border border-[var(--sn-border)] bg-[var(--sn-cream)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--sn-text-muted)]"
              >
                {subject}
              </span>
            ))
          )}
          {teacher.subjects.length > visibleSubjects.length ? (
            <span className="rounded border border-[var(--sn-border)] bg-[var(--sn-cream)] px-2 py-0.5 text-[10px] font-bold text-[var(--sn-text-muted)]">
              +{teacher.subjects.length - visibleSubjects.length}
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-xs font-semibold text-[var(--sn-text-secondary)]">
          {copy.courseCount(courseCount)}
          {sessionCount > 0 ? ` · ${copy.sessionCount(sessionCount)}` : ""}
        </p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-[var(--sn-text-muted)] group-hover:text-[var(--sn-primary)]" />
    </Link>
  );
}
