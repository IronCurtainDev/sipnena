import {
  ADMIN_STUDENT_GRADES,
  ADMIN_STUDENT_MEDIUMS,
  type AdminStudentGrade,
  type AdminStudentMedium,
} from "@repo/contracts";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import type { AdminStudentsCopy } from "./students-strings";

export interface StudentFormValues {
  name: string;
  email: string;
  grade: AdminStudentGrade;
  medium: AdminStudentMedium;
  phone: string;
  notes: string;
}

export function StudentFormFields({
  copy,
  values,
  onChange,
}: {
  copy: AdminStudentsCopy;
  values: StudentFormValues;
  onChange: (next: StudentFormValues) => void;
}) {
  const set = <K extends keyof StudentFormValues>(
    key: K,
    value: StudentFormValues[K],
  ) => onChange({ ...values, [key]: value });

  return (
    <div className="grid gap-3.5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold text-[var(--sn-text-main)]">
          Full name
          <input
            required
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            data-testid="admin-student-name"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-white px-3"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold text-[var(--sn-text-main)]">
          Google email
          <input
            required
            type="email"
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            data-testid="admin-student-email"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-white px-3"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold text-[var(--sn-text-main)]">
          Grade
          <select
            value={values.grade}
            onChange={(e) =>
              set("grade", Number(e.target.value) as AdminStudentGrade)
            }
            data-testid="admin-student-grade"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-white px-3"
          >
            {ADMIN_STUDENT_GRADES.map((g) => (
              <option key={g} value={g}>
                {formatGrade("en", g)}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold text-[var(--sn-text-main)]">
          Study medium
          <select
            value={values.medium}
            onChange={(e) =>
              set("medium", e.target.value as AdminStudentMedium)
            }
            data-testid="admin-student-medium"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-white px-3"
          >
            {ADMIN_STUDENT_MEDIUMS.map((m) => (
              <option key={m} value={m}>
                {formatMedium("en", m)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="grid gap-1 text-sm font-semibold text-[var(--sn-text-main)]">
        Phone (optional)
        <input
          value={values.phone}
          onChange={(e) => set("phone", e.target.value)}
          data-testid="admin-student-phone"
          className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-white px-3"
        />
      </label>

      <label className="grid gap-1 text-sm font-semibold text-[var(--sn-text-main)]">
        Admin notes (optional)
        <textarea
          rows={3}
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          data-testid="admin-student-notes"
          className="rounded-xl border border-[var(--sn-border)] bg-white px-3 py-2"
        />
      </label>

      <p className="text-xs text-[var(--sn-text-secondary)]">{copy.formHint}</p>
    </div>
  );
}
