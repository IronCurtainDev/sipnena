import { Check, Plus } from "lucide-react";
import { useState } from "react";
import {
  normalizeSubject,
  normalizeSubjectsList,
  TEACHER_SUBJECT_OPTIONS,
} from "@/lib/subjects";
import type { AdminTeachersCopy } from "./teachers-strings";

interface TeacherSubjectsFieldProps {
  copy: AdminTeachersCopy;
  value: string[];
  onChange: (next: string[]) => void;
}

export function TeacherSubjectsField({
  copy,
  value,
  onChange,
}: TeacherSubjectsFieldProps) {
  const [custom, setCustom] = useState("");
  const selected = normalizeSubjectsList(value);
  const selectedKeys = new Set(selected.map((s) => s.toLowerCase()));
  const options = normalizeSubjectsList([
    ...TEACHER_SUBJECT_OPTIONS,
    ...selected,
  ]);

  const toggle = (subject: string) => {
    const key = subject.toLowerCase();
    if (selectedKeys.has(key)) {
      onChange(selected.filter((s) => s.toLowerCase() !== key));
      return;
    }
    onChange(normalizeSubjectsList([...selected, subject]));
  };

  const addCustom = () => {
    const next = normalizeSubject(custom);
    if (!next) return;
    if (!selectedKeys.has(next.toLowerCase())) {
      onChange(normalizeSubjectsList([...selected, next]));
    }
    setCustom("");
  };

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-[var(--nl-text-main)]">
          {copy.subjectsLabel}
        </span>
        <span className="text-xs font-semibold text-[var(--nl-text-secondary)]">
          {selected.length} selected
        </span>
      </div>

      <div
        role="group"
        aria-label={copy.subjectsLabel}
        data-testid="admin-teacher-subjects"
        className="flex flex-wrap gap-2"
      >
        {options.map((subject) => {
          const active = selectedKeys.has(subject.toLowerCase());
          return (
            <button
              key={subject}
              type="button"
              onClick={() => toggle(subject)}
              aria-pressed={active}
              data-testid={`admin-teacher-subject-${subject.toLowerCase().replace(/\s+/g, "-")}`}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-bold transition ${
                active
                  ? "border-[var(--nl-primary)] bg-[var(--nl-primary)] text-white"
                  : "border-[var(--nl-border)] bg-white text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
              }`}
            >
              {active ? <Check className="h-3.5 w-3.5" /> : null}
              <span>{subject}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input
          type="text"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder={copy.subjectsCustomPlaceholder}
          aria-label={copy.subjectsCustomPlaceholder}
          data-testid="admin-teacher-subject-custom"
          className="min-h-10 flex-1 rounded-xl border border-slate-300 px-3 text-sm"
        />
        <button
          type="button"
          onClick={addCustom}
          data-testid="admin-teacher-subject-add"
          className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--nl-border)] bg-white px-3.5 text-sm font-bold text-[var(--nl-text-main)] hover:bg-[var(--nl-cream)]"
        >
          <Plus className="h-4 w-4" />
          <span>{copy.subjectsAddBtn}</span>
        </button>
      </div>

      <span className="text-xs font-normal text-[var(--nl-text-secondary)]">
        {copy.subjectsHint}
      </span>
    </div>
  );
}
