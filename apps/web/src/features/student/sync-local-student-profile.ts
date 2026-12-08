import type { StudyMedium } from "@/lib/language-types";
import { updatePrototypeState } from "@/lib/prototype-state";

/** Keep prototype + localStorage grade/medium/subjects aligned with API student profile. */
export function syncLocalStudentProfile(input: {
  grade: number;
  medium: StudyMedium;
  subjects?: string[];
  role?: "student";
}): void {
  updatePrototypeState((prev) => ({
    ...prev,
    ...(input.role ? { role: input.role } : {}),
    grade: input.grade,
    medium: input.medium,
    ...(input.subjects ? { selectedSubjects: input.subjects } : {}),
  }));
  if (input.subjects && typeof window !== "undefined") {
    try {
      localStorage.setItem(
        "nenaloka_chosen_subjects",
        JSON.stringify(input.subjects),
      );
    } catch {
      // localStorage restricted
    }
  }
}
