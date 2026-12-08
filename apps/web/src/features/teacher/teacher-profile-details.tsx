import { BookOpen, Mail, Phone, ShieldCheck } from "lucide-react";
import { TeacherAvatarBadge } from "@/components/ui/teacher-avatar-badge";
import type { TeacherAccount } from "@/data/courses";
import type { TeacherProfileCopy } from "./profile-strings";

interface TeacherProfileDetailsProps {
  teacher: TeacherAccount;
  copy: TeacherProfileCopy;
}

export function TeacherProfileDetails({
  teacher,
  copy,
}: TeacherProfileDetailsProps) {
  return (
    <section className="rounded-3xl border border-slate-300 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-[var(--nl-text-main)]">
          {copy.detailsHeading}
        </h2>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
          {teacher.status === "active" ? "Active" : "Disabled"}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <TeacherAvatarBadge
          name={teacher.name}
          avatarInitials={teacher.avatarInitials}
          avatarUrl={teacher.avatarUrl}
          className="h-16 w-16 bg-[var(--nl-sage)] text-lg font-extrabold text-[var(--nl-primary)]"
        />
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold text-[var(--nl-text-main)]">
            {teacher.name}
          </p>
          <p className="flex items-center gap-1.5 truncate text-sm text-[var(--nl-text-secondary)]">
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{teacher.email}</span>
          </p>
        </div>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--nl-text-muted)]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{copy.subjectsLabel}</span>
          </dt>
          <dd className="mt-1.5 flex flex-wrap gap-1.5">
            {teacher.subjects.length === 0 ? (
              <span className="text-sm text-[var(--nl-text-secondary)]">
                {copy.noSubjects}
              </span>
            ) : (
              teacher.subjects.map((subject) => (
                <span
                  key={subject}
                  className="rounded-full border border-[var(--nl-border)] bg-[var(--nl-cream)] px-2.5 py-1 text-xs font-bold text-[var(--nl-primary)]"
                >
                  {subject}
                </span>
              ))
            )}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-bold uppercase text-[var(--nl-text-muted)]">
            {copy.phoneLabel}
          </dt>
          <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[var(--nl-text-main)]">
            <Phone className="h-3.5 w-3.5 text-[var(--nl-text-muted)]" />
            <span>{teacher.phone || "—"}</span>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-bold uppercase text-[var(--nl-text-muted)]">
            {copy.initialsLabel}
          </dt>
          <dd className="mt-1 text-sm font-semibold text-[var(--nl-text-main)]">
            {teacher.avatarInitials}
          </dd>
        </div>

        <div className="sm:col-span-2">
          <dt className="text-xs font-bold uppercase text-[var(--nl-text-muted)]">
            {copy.bioLabel}
          </dt>
          <dd className="mt-1 whitespace-pre-wrap text-sm text-[var(--nl-text-secondary)]">
            {teacher.bio || "—"}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[var(--nl-border)] bg-[var(--nl-cream)] p-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nl-primary)]" />
        <p className="text-xs font-semibold text-[var(--nl-text-secondary)]">
          {copy.readOnlyNote}
        </p>
      </div>
    </section>
  );
}
