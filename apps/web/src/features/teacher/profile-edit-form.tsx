import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { TeacherMeProfile } from "@repo/contracts";
import { updateTeacherMe } from "./api-teacher-me";
import type { TeacherProfileCopy } from "./profile-strings";

interface ProfileEditFormProps {
  teacher: TeacherMeProfile;
  copy: TeacherProfileCopy;
  onSaved: (message: string) => void;
}

export function ProfileEditForm({
  teacher,
  copy,
  onSaved,
}: ProfileEditFormProps) {
  const [name, setName] = useState(teacher.name);
  const [phone, setPhone] = useState(teacher.phone ?? "");
  const [bio, setBio] = useState(teacher.bio ?? "");
  const [subjectsText, setSubjectsText] = useState(teacher.subjects.join(", "));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: updateTeacherMe,
    onSuccess: () => {
      setErrorMsg(null);
      onSaved(copy.savedToast ?? "Profile saved.");
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  return (
    <form
      className="space-y-3 rounded-3xl border border-slate-300 bg-white p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        const subjects = subjectsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        saveMutation.mutate({
          name: name.trim(),
          phone: phone.trim() || null,
          bio: bio.trim() || null,
          subjects,
        });
      }}
    >
      <h2 className="text-lg font-extrabold text-[var(--nl-text-main)]">
        Edit profile
      </h2>
      <label className="block space-y-1 text-sm font-bold">
        <span>Name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="min-h-11 w-full rounded-xl border border-[var(--nl-border)] px-3"
          required
        />
      </label>
      <label className="block space-y-1 text-sm font-bold">
        <span>{copy.phoneLabel}</span>
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="min-h-11 w-full rounded-xl border border-[var(--nl-border)] px-3"
        />
      </label>
      <label className="block space-y-1 text-sm font-bold">
        <span>{copy.subjectsLabel}</span>
        <input
          value={subjectsText}
          onChange={(e) => setSubjectsText(e.target.value)}
          placeholder="Science, Mathematics"
          className="min-h-11 w-full rounded-xl border border-[var(--nl-border)] px-3"
        />
      </label>
      <label className="block space-y-1 text-sm font-bold">
        <span>{copy.bioLabel}</span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          className="w-full rounded-xl border border-[var(--nl-border)] px-3 py-2"
        />
      </label>
      {errorMsg ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {errorMsg}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={saveMutation.isPending}
        className="min-h-11 rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
      >
        {saveMutation.isPending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
