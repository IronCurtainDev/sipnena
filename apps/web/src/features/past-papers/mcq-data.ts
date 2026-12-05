export interface McqQuestionItem {
  id: string;
  number: number;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const DEFAULT_MCQS: McqQuestionItem[] = [];

export const MATH_MCQS: McqQuestionItem[] = [];

export const ICT_MCQS: McqQuestionItem[] = [];
