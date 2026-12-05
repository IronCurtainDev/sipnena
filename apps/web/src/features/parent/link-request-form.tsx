import { useState } from "react";
import { CheckCircle2, ShieldCheck, AlertCircle } from "lucide-react";
import { ApiError } from "@repo/api-client";
import type { GuardianRelationship } from "@/data/parent-guardian-links";
import { useCreateParentLinkRequest } from "./use-parent-api";
import type { ParentLinkRequestCopy } from "./link-request-strings";

const STATIC_GRADES = [6, 7, 8, 9, 10, 11] as const;

interface Props {
  copy: ParentLinkRequestCopy;
}

export function ParentLinkRequestForm({ copy }: Props) {
  const createRequest = useCreateParentLinkRequest();
  const [childName, setChildName] = useState("");
  const [childEmail, setChildEmail] = useState("");
  const [childGrade, setChildGrade] = useState("");
  const [childMedium, setChildMedium] = useState<"" | "si" | "ta" | "en">("");
  const [relationship, setRelationship] =
    useState<GuardianRelationship>("mother");
  const [contactPhone, setContactPhone] = useState("");
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "err";
    text: string;
  } | null>(null);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setFeedback(null);
        createRequest.mutate(
          {
            childName,
            childEmail: childEmail.trim() || undefined,
            childGrade: childGrade
              ? (Number(childGrade) as 6 | 7 | 8 | 9 | 10 | 11)
              : undefined,
            childMedium: childMedium || undefined,
            contactPhone: contactPhone.trim() || undefined,
            relationship,
            note: note.trim() || undefined,
          },
          {
            onSuccess: () => {
              setChildName("");
              setChildEmail("");
              setChildGrade("");
              setChildMedium("");
              setContactPhone("");
              setNote("");
              setFeedback({ tone: "ok", text: copy.successMsg });
            },
            onError: (err) => {
              setFeedback({
                tone: "err",
                text: err instanceof ApiError ? err.message : copy.genericErr,
              });
            },
          },
        );
      }}
      className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 shadow-xs"
      data-testid="parent-link-request-form"
    >
      <div
        className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-emerald-950"
        data-testid="parent-link-privacy-notice"
      >
        <ShieldCheck
          className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
          aria-hidden
        />
        <div className="space-y-0.5">
          <p className="text-sm font-extrabold">{copy.privacyTitle}</p>
          <p className="text-xs leading-relaxed text-emerald-900/90">
            {copy.privacyBody}
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-extrabold text-[var(--sn-text-main)]">
          {copy.formTitle}
        </h2>
        <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
          {copy.formSub}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.childNameLabel}
          </span>
          <input
            type="text"
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder={copy.childNamePlaceholder}
            autoComplete="off"
            data-testid="parent-link-child-name"
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm text-[var(--sn-text-main)]"
            required
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.childEmailLabel}
          </span>
          <input
            type="email"
            value={childEmail}
            onChange={(e) => setChildEmail(e.target.value)}
            placeholder={copy.childEmailPlaceholder}
            autoComplete="off"
            data-testid="parent-link-child-email"
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm text-[var(--sn-text-main)]"
          />
          <span className="block text-xs text-[var(--sn-text-secondary)]">
            {copy.childEmailHint}
          </span>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.childGradeLabel}
          </span>
          <select
            value={childGrade}
            onChange={(e) => setChildGrade(e.target.value)}
            data-testid="parent-link-child-grade"
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm text-[var(--sn-text-main)]"
          >
            <option value="">{copy.childGradeNone}</option>
            {STATIC_GRADES.map((grade) => (
              <option key={grade} value={String(grade)}>
                Grade {grade}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.childMediumLabel}
          </span>
          <select
            value={childMedium}
            onChange={(e) =>
              setChildMedium(e.target.value as "" | "si" | "ta" | "en")
            }
            data-testid="parent-link-child-medium"
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm text-[var(--sn-text-main)]"
          >
            <option value="">{copy.childMediumNone}</option>
            <option value="si">{copy.medium.si}</option>
            <option value="ta">{copy.medium.ta}</option>
            <option value="en">{copy.medium.en}</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.relationshipLabel}
          </span>
          <select
            value={relationship}
            onChange={(e) =>
              setRelationship(e.target.value as GuardianRelationship)
            }
            data-testid="parent-link-relationship"
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm text-[var(--sn-text-main)]"
          >
            <option value="mother">{copy.relationship.mother}</option>
            <option value="father">{copy.relationship.father}</option>
            <option value="guardian">{copy.relationship.guardian}</option>
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-bold text-[var(--sn-text-main)]">
            {copy.phoneLabel}
          </span>
          <input
            type="tel"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder={copy.phonePlaceholder}
            autoComplete="tel"
            data-testid="parent-link-phone"
            className="h-12 w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 text-sm text-[var(--sn-text-main)]"
          />
          <span className="block text-xs text-[var(--sn-text-secondary)]">
            {copy.phoneHint}
          </span>
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-bold text-[var(--sn-text-main)]">
          {copy.noteLabel}
        </span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={copy.notePlaceholder}
          rows={3}
          data-testid="parent-link-note"
          className="w-full rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 py-3 text-sm text-[var(--sn-text-main)]"
        />
      </label>

      {feedback ? (
        <div
          role="status"
          data-testid="parent-link-feedback"
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-bold ${
            feedback.tone === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {feedback.tone === "ok" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={createRequest.isPending}
        data-testid="parent-link-submit"
        className="inline-flex h-12 items-center justify-center rounded-2xl bg-[var(--sn-primary)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--sn-primary-hover)] disabled:opacity-60"
      >
        {copy.submitBtn}
      </button>
    </form>
  );
}
