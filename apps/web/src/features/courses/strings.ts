import { COURSES_STRINGS_EN } from "./strings.en";
import type { CourseStrings } from "./strings.types";

export const COURSES_STRINGS: CourseStrings = COURSES_STRINGS_EN;

export function formatCourseString(
  template: string,
  vars: Record<string, string | number> = {},
): string {
  let out = template || "";
  Object.entries(vars).forEach(([k, v]) => {
    out = out.replace(`{${k}}`, String(v));
  });
  return out;
}
