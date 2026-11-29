import {
  AIYO_SUBJECTS,
  type AiyoGrade,
  type AiyoLearnerGroup,
} from "@repo/contracts";
import type { AiyoSubject } from "./types";

export const DEFAULT_SCHOOL_GRADE = 8 as AiyoGrade;

const PRIMARY = [
  "Sinhala",
  "Tamil",
  "English",
  "Mathematics",
  "Science",
  "Aesthetics",
  "Health and Physical Education",
  "Buddhism",
  "Hinduism",
  "Christianity",
  "Islam",
  "Other",
] as const;

const SECONDARY = [
  "Sinhala",
  "Tamil",
  "English",
  "Mathematics",
  "Science",
  "History",
  "Geography",
  "Civic Education",
  "ICT",
  "Aesthetics",
  "Art",
  "Music",
  "Dance",
  "Drama",
  "Health and Physical Education",
  "Agriculture",
  "Buddhism",
  "Hinduism",
  "Christianity",
  "Islam",
  "Other",
] as const;

const SENIOR = [
  ...SECONDARY,
  "Design and Technology",
  "Physics",
  "Chemistry",
  "Biology",
  "Accounting",
  "Business Studies",
  "Economics",
] as const;

const ADULT = [
  "English",
  "General English",
  "Digital Skills",
  "Business Studies",
  "Accounting",
  "Economics",
  "Career Skills",
  "Life Skills",
  "General Knowledge",
  "Other",
] as const;

export type AudienceFilter = "all" | AiyoLearnerGroup;

function asSubjects(list: readonly string[]): AiyoSubject[] {
  return list.filter((subject) =>
    AIYO_SUBJECTS.includes(subject as AiyoSubject),
  ) as AiyoSubject[];
}

export function subjectsFor(
  level: AiyoLearnerGroup,
  grade: AiyoGrade,
): AiyoSubject[] {
  const subjects =
    level === "adult"
      ? ADULT
      : grade <= 5
        ? PRIMARY
        : grade <= 9
          ? SECONDARY
          : SENIOR;
  return asSubjects(subjects);
}

/** Subjects shown in library chips for the current audience / grade. */
export function subjectsForFilter(
  audience: AudienceFilter,
  grade: "all" | AiyoGrade,
): AiyoSubject[] {
  if (audience === "adult") return asSubjects(ADULT);
  if (audience === "school" && grade !== "all") {
    return subjectsFor("school", grade);
  }
  if (audience === "school") {
    return asSubjects([...new Set([...PRIMARY, ...SECONDARY, ...SENIOR])]);
  }
  return [];
}

export function learnerLabel(level: AiyoLearnerGroup, grade: AiyoGrade) {
  return level === "adult" ? "Adult learning" : `Grade ${grade}`;
}

export function defaultSubjectFor(
  level: AiyoLearnerGroup,
  grade: AiyoGrade = DEFAULT_SCHOOL_GRADE,
): AiyoSubject {
  return subjectsFor(level, grade)[0] ?? "Other";
}
