import {
  ADMIN_STUDENT_GRADES,
  ADMIN_STUDENT_MEDIUMS,
  type AdminStudent,
  type AdminStudentGrade,
  type AdminStudentMedium,
} from "@repo/contracts";
import { useMutation } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useState } from "react";
import { formatGrade, formatMedium } from "@/lib/i18n-common";
import { createAdminStudent, updateAdminStudent } from "./api-ops";

export function StudentFormDialog({
  open,
  student,
  onClose,
  onSaved,
}: {
  open: boolean;
  student: AdminStudent | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const isEdit = Boolean(student);
  const [name, setName] = useState(student?.name ?? "");
  const [email, setEmail] = useState(student?.email ?? "");
  const [grade, setGrade] = useState<AdminStudentGrade>(student?.grade ?? 10);
  const [medium, setMedium] = useState<AdminStudentMedium>(
    student?.medium ?? "si",
  );
  const [phone, setPhone] = useState(student?.phone ?? "");
  const [notes, setNotes] = useState(student?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      if (isEdit && student) {
        return updateAdminStudent(student.id, {
          name,
          email,
          grade,
          medium,
          phone: phone || null,
          notes: notes || null,
        });
      }
      return createAdminStudent({
        name,
        email,
        grade,
        medium,
        phone: phone || undefined,
        notes: notes || undefined,
      });
    },
    onSuccess: () => {
      onSaved(isEdit ? "Student updated" : "Student created");
      onClose();
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Could not save student.");
    },
  });

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-student-dialog-title"
      data-testid="admin-student-dialog"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
    >
      <div className="w-full max-w-lg rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="admin-student-dialog-title"
              className="text-lg font-extrabold text-[var(--sn-text-main)]"
            >
              {isEdit ? "Edit student" : "Add student"}
            </h2>
            <p className="text-xs text-[var(--sn-text-secondary)]">
              Students sign in with Google using their registered email.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--sn-border)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          className="mt-4 grid gap-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            mutation.mutate();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">
              Full name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="admin-student-name"
                className="min-h-11 rounded-xl border border-slate-300 px-3"
              />
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Google email
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="admin-student-email"
                className="min-h-11 rounded-xl border border-slate-300 px-3"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">
              Grade
              <select
                value={grade}
                onChange={(e) =>
                  setGrade(Number(e.target.value) as AdminStudentGrade)
                }
                data-testid="admin-student-grade"
                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3"
              >
                {ADMIN_STUDENT_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {formatGrade("en", g)}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-semibold">
              Study medium
              <select
                value={medium}
                onChange={(e) =>
                  setMedium(e.target.value as AdminStudentMedium)
                }
                data-testid="admin-student-medium"
                className="min-h-11 rounded-xl border border-slate-300 bg-white px-3"
              >
                {ADMIN_STUDENT_MEDIUMS.map((m) => (
                  <option key={m} value={m}>
                    {formatMedium("en", m)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="grid gap-1 text-sm font-semibold">
            Phone (optional)
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              data-testid="admin-student-phone"
              className="min-h-11 rounded-xl border border-slate-300 px-3"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Admin notes (optional)
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              data-testid="admin-student-notes"
              className="rounded-xl border border-slate-300 px-3 py-2"
            />
          </label>

          {error ? (
            <p className="text-sm font-semibold text-red-700" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--sn-border)] px-4 text-sm font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              data-testid="admin-student-save"
              className="inline-flex min-h-11 items-center rounded-xl bg-[var(--sn-primary)] px-5 text-sm font-extrabold text-white disabled:opacity-50"
            >
              {mutation.isPending ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
