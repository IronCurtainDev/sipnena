import { Eye, EyeOff, FileDown, Trash2 } from "lucide-react";
import {
  PAPER_KIND_LABELS,
  PAPER_KINDS,
  type ManagedPaper,
  type PaperKind,
} from "./store";

export function PaperKindFilters({
  papers,
  kindFilter,
  onChange,
}: {
  papers: ManagedPaper[];
  kindFilter: PaperKind | "all";
  onChange: (value: PaperKind | "all") => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <FilterChip
        active={kindFilter === "all"}
        label={`All (${papers.length})`}
        onClick={() => onChange("all")}
      />
      {PAPER_KINDS.map((kind) => (
        <FilterChip
          key={kind}
          active={kindFilter === kind}
          label={`${PAPER_KIND_LABELS[kind]} (${papers.filter((p) => p.category === kind).length})`}
          onClick={() => onChange(kind)}
        />
      ))}
    </div>
  );
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-10 rounded-xl border px-3 text-xs font-bold ${
        active
          ? "border-[var(--sn-primary)] bg-[var(--sn-primary)] text-white"
          : "border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)]"
      }`}
    >
      {label}
    </button>
  );
}

export function PaperRow({
  paper,
  quizTitle,
  onTogglePublish,
  onDelete,
  onPrint,
  onPrintAnswers,
}: {
  paper: ManagedPaper;
  quizTitle?: string;
  onTogglePublish: () => void;
  onDelete: () => void;
  onPrint: () => void;
  onPrintAnswers: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-semibold text-[var(--sn-primary)]">
            {PAPER_KIND_LABELS[paper.category]}
          </span>
          <span className="font-bold text-[var(--sn-text-main)]">
            {paper.title}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              paper.published
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }`}
          >
            {paper.published ? "Visible" : "Hidden"}
          </span>
        </div>
        <p className="text-xs text-[var(--sn-text-secondary)]">
          Grade {paper.grade} · {paper.subject} · {paper.medium} · {paper.year}
          {paper.term ? ` · ${paper.term}` : ""}
          {paper.province ? ` · ${paper.province}` : ""} · {paper.paperType} ·{" "}
          {paper.durationMinutes} min · {paper.totalMarks} marks
          {quizTitle ? ` · Quiz: ${quizTitle}` : ""}
          {paper.lastPrintedAt ? ` · Printed ${paper.lastPrintedAt}` : ""}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-semibold hover:border-[var(--sn-primary)]"
        >
          <FileDown className="h-4 w-4" aria-hidden="true" />
          Print / PDF
        </button>
        {paper.linkedQuizId ? (
          <button
            type="button"
            onClick={onPrintAnswers}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-semibold hover:border-[var(--sn-primary)]"
          >
            Print + answers
          </button>
        ) : null}
        <button
          type="button"
          onClick={onTogglePublish}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-semibold"
        >
          {paper.published ? (
            <>
              <EyeOff className="h-4 w-4" aria-hidden="true" />
              Hide
            </>
          ) : (
            <>
              <Eye className="h-4 w-4" aria-hidden="true" />
              Publish
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${paper.title}`}
          className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-rose-500/30 px-3 text-xs font-semibold text-rose-600"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete
        </button>
      </div>
    </div>
  );
}
