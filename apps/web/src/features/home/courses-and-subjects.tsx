import { ChevronRight } from "lucide-react";
import { useStudentEnrollments } from "@/features/student/use-student-courses";
import { useStudentMe } from "@/features/student/use-student-me";
import { HOME_SUBJECTS } from "./mock-data";
import { HOME_STRINGS, type HomeStrings } from "./strings";

export { NewCoursesSection } from "./new-courses-section";

interface CoursesAndSubjectsProps {
  onSubjectClick: (id: string) => void;
}

function getChosenSubjectsFromStorage(): string[] {
  try {
    const raw = window.localStorage.getItem("nenaloka_chosen_subjects");
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((s): s is string => typeof s === "string")
      : [];
  } catch {
    return [];
  }
}

function normalizeSubjectId(subject: string): string {
  const key = subject.trim().toLowerCase();
  if (key.includes("math")) return "maths";
  if (key.includes("science")) return "science";
  if (key.includes("english")) return "english";
  if (key.includes("sinhala")) return "sinhala";
  if (key.includes("ict") || key.includes("computer")) return "ict";
  if (key.includes("history")) return "history";
  return key;
}

export function MySubjectsSection({ onSubjectClick }: CoursesAndSubjectsProps) {
  const t = HOME_STRINGS;
  const enrollmentsQuery = useStudentEnrollments();
  const { data: me } = useStudentMe();
  const subjectIds = new Set<string>();
  for (const enrollment of enrollmentsQuery.data?.data ?? []) {
    subjectIds.add(normalizeSubjectId(enrollment.course.subject));
  }
  for (const s of me?.subjects ?? getChosenSubjectsFromStorage()) {
    subjectIds.add(s === "firstLang" ? "sinhala" : s);
  }
  const visibleSubjects = HOME_SUBJECTS.filter((sub) => subjectIds.has(sub.id));

  return (
    <section aria-labelledby="subjects-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="subjects-heading"
          className="text-lg font-bold leading-normal text-[var(--nl-text-main)] sm:text-xl"
        >
          {t.mySubjectsTitle}
        </h2>

        <button
          type="button"
          onClick={() => onSubjectClick("all")}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 py-1 text-sm font-bold text-[var(--nl-primary)] transition hover:bg-[var(--nl-surface-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)]"
        >
          <span>{t.viewAllBtn}</span>
          <ChevronRight
            className="hidden h-4 w-4 sm:inline"
            aria-hidden="true"
          />
        </button>
      </div>

      {visibleSubjects.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-4 text-sm text-[var(--nl-text-secondary)]">
          {t.emptySubjects}
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3">
          {visibleSubjects.map((sub) => {
            const label = getSubjectName(sub.id, t);
            const Icon = sub.icon;

            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => onSubjectClick(sub.id)}
                className="group flex min-h-[80px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-2.5 py-2.5 text-center transition hover:border-[var(--nl-border-selected)] hover:bg-[var(--nl-surface-selected)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)] sm:min-h-[92px] sm:items-start sm:px-3 sm:py-3 sm:text-left"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${sub.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </span>

                <div className="w-full min-w-0">
                  <div className="truncate text-xs font-bold text-[var(--nl-text-main)] sm:text-sm">
                    <span className="sm:hidden">{sub.mobileLabel}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </div>
                  <div className="hidden truncate text-xs font-medium text-[var(--nl-text-muted)] sm:block">
                    {sub.nativeScript}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function getSubjectName(id: string, t: HomeStrings): string {
  switch (id) {
    case "maths":
      return t.sub_maths;
    case "science":
      return t.sub_science;
    case "english":
      return t.sub_english;
    case "sinhala":
      return t.sub_sinhala;
    case "ict":
      return t.sub_ict;
    case "history":
      return t.sub_history;
    default:
      return id;
  }
}
