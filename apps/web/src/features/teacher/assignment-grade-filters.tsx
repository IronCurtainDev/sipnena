import { ASSIGNMENT_GRADES, type Grade } from "@/data/courses";
import { formatGrade } from "@/lib/i18n-common";

interface AssignmentGradeFiltersProps {
  gradeFilter: Grade | "all";
  allGradesLabel: string;
  onChange: (next: Grade | "all") => void;
}

export function AssignmentGradeFilters({
  gradeFilter,
  allGradesLabel,
  onChange,
}: AssignmentGradeFiltersProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange("all")}
        className={`min-h-10 rounded-full px-4 text-xs font-bold ${
          gradeFilter === "all"
            ? "bg-[var(--nl-primary)] text-white"
            : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)]"
        }`}
      >
        {allGradesLabel}
      </button>
      {ASSIGNMENT_GRADES.map((g) => (
        <button
          key={g}
          type="button"
          onClick={() => onChange(g)}
          className={`min-h-10 rounded-full px-4 text-xs font-bold ${
            gradeFilter === g
              ? "bg-[var(--nl-primary)] text-white"
              : "border border-[var(--nl-border)] bg-[var(--nl-surface)] text-[var(--nl-text-main)]"
          }`}
        >
          {formatGrade("en", g)}
        </button>
      ))}
    </div>
  );
}
