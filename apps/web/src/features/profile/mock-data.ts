export interface GradeOption {
  value: string;
  label: string;
  sub: string;
  isCurrent?: boolean;
}

export const GRADE_OPTIONS: GradeOption[] = [
  { value: "6", label: "Grade 6", sub: "Junior Secondary (Foundation)" },
  { value: "7", label: "Grade 7", sub: "Junior Secondary (Foundation)" },
  {
    value: "8",
    label: "Grade 8",
    sub: "Junior Secondary (Current Grade)",
    isCurrent: true,
  },
  { value: "9", label: "Grade 9", sub: "Junior Secondary (Pre-O/L Prep)" },
  {
    value: "10",
    label: "Grade 10",
    sub: "Senior Secondary (G.C.E. O/L Foundation)",
  },
  {
    value: "11",
    label: "Grade 11",
    sub: "Senior Secondary (G.C.E. O/L Exam Year)",
  },
];
