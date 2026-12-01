import { useState } from "react";
import { useCoursesStore } from "@/data/courses";
import {
  createParentLinkRequest,
  ParentGuardianMutationError,
} from "@/data/parent-guardian-mutations";
import type { GuardianRelationship } from "@/data/parent-guardian-links";
import type { ParentLinkRequestCopy } from "./link-request-strings";

interface Props {
  guardianId: string;
  copy: ParentLinkRequestCopy;
}

export function ParentLinkRequestForm({ guardianId, copy }: Props) {
  const { store } = useCoursesStore();
  const [childName, setChildName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [relationship, setRelationship] =
    useState<GuardianRelationship>("mother");
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setFeedback(null);
        try {
          createParentLinkRequest({
            guardianId,
            childName,
            studentId: studentId || null,
            relationship,
            note,
          });
          setChildName("");
          setStudentId("");
          setNote("");
          setFeedback(copy.successMsg);
        } catch (err) {
          setFeedback(
            err instanceof ParentGuardianMutationError
              ? err.message
              : copy.genericErr,
          );
        }
      }}
      className="max-w-xl space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs"
      data-testid="parent-link-request-form"
    >
      <div>
        <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
          {copy.formTitle}
        </h2>
        <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
          {copy.formSub}
        </p>
      </div>
      <label className="block space-y-1.5">
        <span className="text-sm font-bold">{copy.childNameLabel}</span>
        <input
          value={childName}
          onChange={(e) => setChildName(e.target.value)}
          className="h-12 w-full rounded-2xl border border-[var(--sn-border)] px-4"
          required
        />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-bold">{copy.studentSelectLabel}</span>
        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="h-12 w-full rounded-2xl border border-[var(--sn-border)] px-4"
        >
          <option value="">{copy.studentSelectNone}</option>
          {store.students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.id})
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-bold">{copy.relationshipLabel}</span>
        <select
          value={relationship}
          onChange={(e) =>
            setRelationship(e.target.value as GuardianRelationship)
          }
          className="h-12 w-full rounded-2xl border border-[var(--sn-border)] px-4"
        >
          <option value="mother">{copy.relationship.mother}</option>
          <option value="father">{copy.relationship.father}</option>
          <option value="guardian">{copy.relationship.guardian}</option>
        </select>
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-bold">{copy.noteLabel}</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className="w-full rounded-2xl border border-[var(--sn-border)] px-4 py-3"
        />
      </label>
      {feedback ? (
        <p className="text-sm font-bold text-[var(--sn-primary)]">{feedback}</p>
      ) : null}
      <button
        type="submit"
        className="inline-flex h-12 items-center justify-center rounded-2xl bg-[var(--sn-primary)] px-6 text-sm font-bold text-white"
      >
        {copy.submitBtn}
      </button>
    </form>
  );
}
