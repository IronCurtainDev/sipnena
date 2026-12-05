export interface PartTwoQuestionItem {
  id: string;
  numberLabel: string;
  title: string;
  marks: number;
  prompt: string;
  markingScheme: string[];
}

export const DEFAULT_PART_TWO: PartTwoQuestionItem[] = [];

export const MATH_PART_TWO: PartTwoQuestionItem[] = [];

export const HIST_PART_TWO: PartTwoQuestionItem[] = [];
