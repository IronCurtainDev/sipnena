import { Link } from "@tanstack/react-router";
import { ArrowLeft, HelpCircle, ShieldAlert } from "lucide-react";
import type { StudentAccount } from "@/data/courses";
import type { ParentChildIssuesReport } from "./child-issues";

export function ParentUnlinkedChildNotice() {
  return (
    <section
      data-testid="parent-unlinked-child-notice"
      className="space-y-4 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <ShieldAlert
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--nl-primary)]"
          aria-hidden
        />
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold text-[var(--nl-text-main)]">
            This student is not linked to your account
          </h2>
          <p className="text-sm text-[var(--nl-text-secondary)]">
            For child privacy, parents can only view progress and alerts for
            children verified and linked by school staff.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          to="/parent"
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] px-4 text-sm font-bold text-[var(--nl-text-main)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span>Back to My children</span>
        </Link>
        <Link
          to="/parent/link-request"
          className="inline-flex min-h-11 items-center rounded-2xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-white"
        >
          Request a child link
        </Link>
      </div>
    </section>
  );
}

export function ParentChildFilterBar({
  childrenList,
  activeId,
  onChange,
}: {
  childrenList: StudentAccount[];
  activeId: string;
  onChange: (id: string) => void;
}) {
  if (childrenList.length <= 1) return null;
  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filter by child"
    >
      <button
        type="button"
        onClick={() => onChange("all")}
        className={`min-h-11 rounded-full px-4 text-xs font-bold ${
          activeId === "all"
            ? "bg-[var(--nl-primary)] text-white"
            : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)]"
        }`}
      >
        All children ({childrenList.length})
      </button>
      {childrenList.map((child) => (
        <button
          key={child.id}
          type="button"
          onClick={() => onChange(child.id)}
          className={`min-h-11 rounded-full px-4 text-xs font-bold ${
            activeId === child.id
              ? "bg-[var(--nl-primary)] text-white"
              : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)]"
          }`}
        >
          {child.name}
        </button>
      ))}
    </div>
  );
}

export function ParentQuizMistakesPanel({
  mistakes,
}: {
  mistakes: ParentChildIssuesReport["mistakes"];
}) {
  if (mistakes.length === 0) return null;
  return (
    <section
      data-testid="parent-quiz-mistakes"
      className="space-y-3 rounded-3xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 shadow-xs"
    >
      <h3 className="flex items-center gap-2 text-lg font-extrabold text-[var(--nl-text-main)]">
        <HelpCircle className="h-5 w-5 text-amber-700" aria-hidden />
        <span>Topics Needing Revision ({mistakes.length} wrong answers)</span>
      </h3>
      <ul className="space-y-3">
        {mistakes.map((m, idx) => (
          <li
            key={`${m.studentId}-${m.id}-${idx}`}
            className="space-y-1.5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)] p-4 text-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-[var(--nl-text-main)]">
                {m.prompt}
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                {m.studentName} · {m.source}
              </span>
            </div>
            <p className="text-xs font-semibold text-rose-800">
              Child answered: {m.wrongAnswer || "—"}
            </p>
            <p className="text-xs font-semibold text-emerald-800">
              Correct answer: {m.options[m.correctIndex]}
            </p>
            {m.explanation ? (
              <p className="text-xs text-[var(--nl-text-secondary)]">
                Explanation: {m.explanation}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
