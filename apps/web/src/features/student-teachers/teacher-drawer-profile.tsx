import type { TeacherAccount } from "@/data/courses";
import { formatSubject } from "@/lib/i18n-common";
import type { AppLanguage } from "@/lib/language";
import type { StudentTeachersCopy } from "./strings";

interface TeacherDrawerProfileProps {
  lang: AppLanguage;
  copy: StudentTeachersCopy;
  teacher: TeacherAccount;
}

export function TeacherDrawerProfile({
  lang,
  copy,
  teacher,
}: TeacherDrawerProfileProps) {
  return (
    <section
      className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-cream)]/70 p-4"
      data-testid="student-teacher-profile"
    >
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--sn-text-muted)]">
        {copy.profileHeading}
      </p>
      <div className="mt-3 flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--sn-sage)] text-lg font-extrabold text-[var(--sn-primary)]"
        >
          {teacher.avatarInitials}
        </span>
        <div className="min-w-0">
          <h2
            id="student-teacher-drawer-title"
            className="text-xl font-extrabold text-[var(--sn-primary)]"
          >
            {teacher.name}
          </h2>
          {teacher.bio ? (
            <p className="mt-1 text-sm leading-relaxed text-[var(--sn-text-secondary)]">
              {teacher.bio}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-xs font-bold uppercase tracking-wide text-[var(--sn-text-muted)]">
          {copy.subjectsLabel}
        </h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {teacher.subjects.length === 0 ? (
            <p className="text-sm text-[var(--sn-text-secondary)]">
              {copy.noSubjects}
            </p>
          ) : (
            teacher.subjects.map((subject) => (
              <span
                key={subject}
                className="rounded-full border border-[var(--sn-border)] bg-white px-2.5 py-1 text-xs font-bold text-[var(--sn-primary)]"
              >
                {formatSubject(lang, subject)}
              </span>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
