import { TeacherAvatarField } from "./teacher-avatar-field";
import { TeacherSubjectsField } from "./teacher-subjects-field";
import type { AdminTeachersCopy } from "./teachers-strings";

export interface TeacherFormValues {
  name: string;
  email: string;
  subjects: string[];
  bio: string;
  phone: string;
  avatarInitials: string;
  avatarUrl?: string;
}

interface TeacherFormFieldsProps {
  copy: AdminTeachersCopy;
  values: TeacherFormValues;
  onChange: (updater: (prev: TeacherFormValues) => TeacherFormValues) => void;
}

export function TeacherFormFields({
  copy,
  values,
  onChange,
}: TeacherFormFieldsProps) {
  return (
    <div className="grid gap-4">
      <TeacherAvatarField
        copy={copy}
        name={values.name}
        initials={values.avatarInitials}
        value={values.avatarUrl}
        onChange={(avatarUrl) => onChange((v) => ({ ...v, avatarUrl }))}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">
          {copy.nameLabel}
          <input
            required
            value={values.name}
            onChange={(e) => onChange((v) => ({ ...v, name: e.target.value }))}
            data-testid="admin-teacher-name"
            className="min-h-11 rounded-xl border border-slate-300 px-3"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          {copy.emailLabel}
          <input
            required
            type="email"
            value={values.email}
            onChange={(e) => onChange((v) => ({ ...v, email: e.target.value }))}
            data-testid="admin-teacher-email"
            className="min-h-11 rounded-xl border border-slate-300 px-3"
          />
          <span className="text-xs font-normal text-[var(--nl-text-secondary)]">
            {copy.emailHint}
          </span>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">
          {copy.phoneLabel}
          <input
            value={values.phone}
            onChange={(e) => onChange((v) => ({ ...v, phone: e.target.value }))}
            data-testid="admin-teacher-phone"
            className="min-h-11 rounded-xl border border-slate-300 px-3"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          {copy.initialsLabel}
          <input
            value={values.avatarInitials}
            onChange={(e) =>
              onChange((v) => ({ ...v, avatarInitials: e.target.value }))
            }
            maxLength={3}
            data-testid="admin-teacher-initials"
            className="min-h-11 rounded-xl border border-slate-300 px-3"
          />
        </label>
      </div>

      <TeacherSubjectsField
        copy={copy}
        value={values.subjects}
        onChange={(subjects) => onChange((v) => ({ ...v, subjects }))}
      />

      <label className="grid gap-1 text-sm font-semibold">
        {copy.bioLabel}
        <textarea
          value={values.bio}
          onChange={(e) => onChange((v) => ({ ...v, bio: e.target.value }))}
          rows={4}
          data-testid="admin-teacher-bio"
          className="rounded-xl border border-slate-300 px-3 py-2"
        />
      </label>
    </div>
  );
}
