import type { StudyMedium } from "@/lib/language-types";
import { updatePrototypeState } from "@/lib/prototype-state";

/** Keep prototype + localStorage grade/medium aligned with API student profile. */
export function syncLocalStudentProfile(input: {
  grade: number;
  medium: StudyMedium;
  role?: "student";
}): void {
  updatePrototypeState((prev) => ({
    ...prev,
    ...(input.role ? { role: input.role } : {}),
    grade: input.grade,
    medium: input.medium,
  }));
}
