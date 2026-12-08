import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import {
  TeacherMutationError,
  updateTeacher,
  type TeacherAccount,
} from "@/data/courses";
import type { TeacherProfileCopy } from "./profile-strings";

interface TeacherPasswordFormProps {
  teacher: TeacherAccount;
  copy: TeacherProfileCopy;
  onToast: (message: string) => void;
}

const MIN_PASSWORD_LENGTH = 8;

export function TeacherPasswordForm({
  teacher,
  copy,
  onToast,
}: TeacherPasswordFormProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!teacher.password || currentPassword !== teacher.password) {
      setError(copy.currentPasswordWrong);
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(copy.passwordTooShort);
      return;
    }
    if (newPassword === currentPassword) {
      setError(copy.passwordSame);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(copy.passwordMismatch);
      return;
    }

    try {
      updateTeacher(teacher.id, { password: newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onToast(copy.passwordUpdatedToast);
    } catch (err) {
      setError(
        err instanceof TeacherMutationError ? err.message : copy.errorGeneric,
      );
    }
  };

  return (
    <section className="rounded-3xl border border-slate-300 bg-white p-5 shadow-xs sm:p-6">
      <h2 className="flex items-center gap-2 text-xl font-extrabold text-[var(--nl-text-main)]">
        <KeyRound className="h-5 w-5 text-[var(--nl-primary)]" />
        <span>{copy.passwordHeading}</span>
      </h2>
      <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
        {copy.passwordSub}
      </p>

      <form className="mt-4 grid gap-3" onSubmit={handleSubmit}>
        <label className="grid gap-1 text-sm font-semibold">
          {copy.currentPasswordLabel}
          <input
            required
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            data-testid="teacher-profile-current-password"
            className="min-h-11 rounded-xl border border-slate-300 px-3"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          {copy.newPasswordLabel}
          <input
            required
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            data-testid="teacher-profile-new-password"
            className="min-h-11 rounded-xl border border-slate-300 px-3"
          />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          {copy.confirmPasswordLabel}
          <input
            required
            type="password"
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            data-testid="teacher-profile-confirm-password"
            className="min-h-11 rounded-xl border border-slate-300 px-3"
          />
        </label>
        {error ? (
          <p className="text-sm font-semibold text-red-700" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          data-testid="teacher-profile-password-save"
          className="mt-1 min-h-12 w-fit rounded-2xl bg-[var(--nl-primary)] px-5 text-base font-extrabold text-white hover:bg-[var(--nl-primary-hover)]"
        >
          {copy.updatePasswordBtn}
        </button>
      </form>
    </section>
  );
}
