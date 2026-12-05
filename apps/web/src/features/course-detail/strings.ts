import { STRINGS_EN } from "./strings.en";
import type { CourseDetailStrings } from "./strings.types";

export const COURSE_DETAIL_STRINGS: CourseDetailStrings = STRINGS_EN;

export function formatCourseDetailString(
  template: string,
  vars: Record<string, string | number> = {},
): string {
  let out = template || "";
  Object.entries(vars).forEach(([k, v]) => {
    out = out.replace(`{${k}}`, String(v));
  });
  return out;
}
