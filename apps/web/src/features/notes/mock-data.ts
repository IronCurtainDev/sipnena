export type MaterialCategory =
  | "Lesson Tutes"
  | "Short Notes"
  | "Formula Sheets"
  | "Mind Maps"
  | "School Textbooks";

export interface StudyMaterialItem {
  id: string;
  category: MaterialCategory;
  title: string;
  subject: string;
  grade: number;
  mediumLabel: string;
  courseId: string;
  sizeLabel: string;
  pages: number;
  summary: string;
  bullets: string[];
}

export const MATERIAL_CATEGORIES: Array<"All" | MaterialCategory> = [
  "All",
  "Lesson Tutes",
  "Short Notes",
  "Formula Sheets",
  "Mind Maps",
  "School Textbooks",
];

export const STUDY_MATERIALS: StudyMaterialItem[] = [];
