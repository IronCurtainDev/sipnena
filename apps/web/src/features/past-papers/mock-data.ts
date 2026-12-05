import type { LocalizedText } from "@/lib/i18n-common";
import type { StudyMedium } from "@/lib/language-types";
import type { McqQuestionItem } from "./mcq-data";
import type { PartTwoQuestionItem } from "./part-two-data";

export type { McqQuestionItem } from "./mcq-data";
export type { PartTwoQuestionItem } from "./part-two-data";

export type PaperType = "Part I MCQ" | "Part II Structured & Essay";

export interface PastPaperItem {
  id: string;
  title: LocalizedText;
  subject: string;
  grade: number;
  year: number;
  medium: StudyMedium;
  paperType: PaperType;
  durationMinutes: number;
  totalMarks: number;
  mcqs: McqQuestionItem[];
  partTwo: PartTwoQuestionItem[];
}

export const PAST_PAPERS: PastPaperItem[] = [];
