import { BookOpen, Radio } from "lucide-react";
import { TeacherAvatarBadge } from "@/components/ui/teacher-avatar-badge";
import type { TeacherDirectoryCard } from "@repo/contracts";
import { formatSubject } from "@/lib/i18n-common";
import type { StudentTeachersCopy } from "./strings";

interface TeacherDrawerProfileProps {
  copy: StudentTeachersCopy;
  teacher: TeacherDirectoryCard;
  courseCount: number;
  sessionCount: number;
}

export function TeacherDrawerProfile({
  copy,
  teacher,
  courseCount,
  sessionCount,
}: TeacherDrawerProfileProps) {
  return (
    <section
      className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 py-5 sm:px-6 sm:py-6"
      data-testid="student-teacher-profile"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
        <TeacherAvatarBadge
          name={teacher.name}
          avatarInitials={teacher.avatarInitials}
          avatarUrl={teacher.avatarUrl ?? undefined}
          className="h-20 w-20 bg-[var(--nl-sage)] text-2xl font-extrabold text-[var(--nl-primary)] sm:h-24 sm:w-24 sm:text-3xl"
        />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="space-y-1.5">
            <h2
              id="student-teacher-drawer-title"
              className="text-2xl font-extrabold tracking-tight text-[var(--nl-primary)] sm:text-3xl"
            >
              {teacher.name}
            </h2>
            {teacher.bio ? (
              <p className="max-w-3xl text-base leading-relaxed text-[var(--nl-text-secondary)]">
                {teacher.bio}
              </p>
            ) : (
              <p className="text-base text-[var(--nl-text-secondary)]">
                {copy.profileFallback}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--nl-text-secondary)]">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-olive)] px-3 py-1.5 text-[var(--nl-primary)]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.courseCount(courseCount)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-3 py-1.5">
              <Radio
                className="h-3.5 w-3.5 text-[var(--nl-primary)]"
                aria-hidden="true"
              />
              {copy.sessionCount(sessionCount)}
            </span>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-[var(--nl-text-main)]">
              {copy.subjectsLabel}
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {teacher.subjects.length === 0 ? (
                <p className="text-base text-[var(--nl-text-secondary)]">
                  {copy.noSubjects}
                </p>
              ) : (
                teacher.subjects.map((subject) => (
                  <span
                    key={subject}
                    className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] px-3 py-1.5 text-sm font-bold text-[var(--nl-primary)]"
                  >
                    {formatSubject("en", subject)}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
