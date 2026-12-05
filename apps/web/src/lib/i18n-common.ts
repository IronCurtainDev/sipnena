import type { StudyMedium } from "./language-types";

/** English UI label for seeded / prototype content. */
export type LocalizedText = string;

export function tText(_lang: string, item: LocalizedText): string {
  return item;
}

export function formatGrade(_lang: string, grade: number): string {
  return `Grade ${grade}`;
}

export function formatGradeShort(_lang: string, grade: number): string {
  return `G${grade}`;
}

export function formatMedium(_lang: string, medium: StudyMedium): string {
  return medium === "si"
    ? "Sinhala Medium"
    : medium === "ta"
      ? "Tamil Medium"
      : "English Medium";
}

export const SUBJECT_NAME_MAP: Record<string, string> = {
  All: "All Subjects",
  Science: "Science",
  Mathematics: "Mathematics",
  Maths: "Maths",
  ICT: "ICT",
  English: "English",
  History: "History",
  Sinhala: "Sinhala",
  Tamil: "Tamil",
};

export function formatSubject(_lang: string, subject: string): string {
  return SUBJECT_NAME_MAP[subject] ?? subject;
}

export const TERM_NAME_MAP: Record<"Term 1" | "Term 2" | "Term 3", string> = {
  "Term 1": "Term 1",
  "Term 2": "Term 2",
  "Term 3": "Term 3",
};
