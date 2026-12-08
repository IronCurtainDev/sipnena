import type { StudentAssignmentStatus } from "@/data/courses";

export const STUDENT_ASSIGN_COPY = {
  title: "Assignments",
  subtitle:
    "See what to do, submit your answer or notebook photo, then check your teacher's marks.",
  empty: "No assignments in this list yet.",
  all: "All",
  todo: "To do",
  submitted: "Submitted",
  graded: "Graded",
  overdue: "Overdue",
  dueLabel: "Due",
  marksLabel: "Marks",
} as const;

export function statusLabel(
  _lang: string,
  status: StudentAssignmentStatus,
): string {
  const t = STUDENT_ASSIGN_COPY;
  if (status === "todo") return t.todo;
  if (status === "submitted") return t.submitted;
  if (status === "graded") return t.graded;
  return t.overdue;
}

export function statusBadgeClass(status: StudentAssignmentStatus): string {
  if (status === "graded") return "bg-emerald-100 text-emerald-900";
  if (status === "submitted")
    return "bg-[var(--nl-olive)] text-[var(--nl-primary)]";
  if (status === "overdue") return "bg-amber-100 text-amber-950";
  return "bg-[var(--nl-surface-muted)] text-[var(--nl-text-main)]";
}
