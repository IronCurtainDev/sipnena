import { useEffect, useState } from "react";

/** All paper kinds teachers can publish from one Exam Prep hub. */
export type PaperKind =
  | "past-paper"
  | "semester-paper"
  | "model-paper"
  | "practice-paper"
  | "quiz-paper";

/** @deprecated Use PaperKind — kept as alias for older localStorage rows. */
export type PaperCategory = PaperKind;

export const PAPER_KINDS: PaperKind[] = [
  "past-paper",
  "semester-paper",
  "model-paper",
  "practice-paper",
  "quiz-paper",
];

export const PAPER_KIND_LABELS: Record<PaperKind, string> = {
  "past-paper": "Past Paper",
  "semester-paper": "Semester / Term",
  "model-paper": "Model Paper",
  "practice-paper": "Practice Paper",
  "quiz-paper": "Quiz Paper",
};

export interface ManagedPaper {
  id: string;
  category: PaperKind;
  title: string;
  subject: string;
  grade: number;
  year: number;
  term?: "Term 1" | "Term 2" | "Term 3";
  province?: string;
  medium: "Sinhala" | "Tamil" | "English";
  paperType: "Part I MCQ" | "Part II Structured & Essay" | "Full Paper";
  durationMinutes: number;
  totalMarks: number;
  markingSchemeNote: string;
  /** Optional link to a course-store quiz for printable papers. */
  linkedQuizId?: string;
  /** Last client-side print/PDF action (ISO date). */
  lastPrintedAt?: string;
  published: boolean;
  createdAt: string;
}

export interface QuizReportItem {
  id: string;
  studentName: string;
  courseName: string;
  quizTitle: string;
  subject: string;
  score: number;
  total: number;
  attemptedAt: string;
  visibleToStudent: boolean;
}

export interface WrongAnswerItem {
  id: string;
  subject: string;
  source: string;
  question: string;
  studentAnswer: string;
  correctAnswer: string;
  teacherExplanation: string;
  publishedToStudents: boolean;
  reviewedByStudent: boolean;
}

export interface ExamPrepState {
  papers: ManagedPaper[];
  quizReports: QuizReportItem[];
  wrongAnswers: WrongAnswerItem[];
}

const STORAGE_KEY = "sipnena.examPrep.v1";
const CHANGE_EVENT = "sipnena:exam-prep-changed";

const EMPTY_STATE: ExamPrepState = {
  papers: [],
  quizReports: [],
  wrongAnswers: [],
};

const LEGACY_KINDS = new Set<string>([
  "past-paper",
  "semester-paper",
  "model-paper",
  "practice-paper",
  "quiz-paper",
]);

function normalizePaper(raw: Partial<ManagedPaper>): ManagedPaper | null {
  if (!raw || typeof raw.id !== "string" || typeof raw.title !== "string") {
    return null;
  }
  const category = LEGACY_KINDS.has(String(raw.category))
    ? (raw.category as PaperKind)
    : "past-paper";
  return {
    id: raw.id,
    category,
    title: raw.title,
    subject: typeof raw.subject === "string" ? raw.subject : "Mathematics",
    grade: typeof raw.grade === "number" ? raw.grade : 11,
    year: typeof raw.year === "number" ? raw.year : new Date().getFullYear(),
    term: raw.term,
    province: raw.province,
    medium:
      raw.medium === "Sinhala" ||
      raw.medium === "Tamil" ||
      raw.medium === "English"
        ? raw.medium
        : "English",
    paperType:
      raw.paperType === "Part I MCQ" ||
      raw.paperType === "Part II Structured & Essay" ||
      raw.paperType === "Full Paper"
        ? raw.paperType
        : "Full Paper",
    durationMinutes:
      typeof raw.durationMinutes === "number" ? raw.durationMinutes : 120,
    totalMarks: typeof raw.totalMarks === "number" ? raw.totalMarks : 100,
    markingSchemeNote:
      typeof raw.markingSchemeNote === "string" ? raw.markingSchemeNote : "",
    linkedQuizId:
      typeof raw.linkedQuizId === "string" ? raw.linkedQuizId : undefined,
    lastPrintedAt:
      typeof raw.lastPrintedAt === "string" ? raw.lastPrintedAt : undefined,
    published: Boolean(raw.published),
    createdAt:
      typeof raw.createdAt === "string"
        ? raw.createdAt
        : new Date().toISOString().slice(0, 10),
  };
}

export function loadExamPrepState(): ExamPrepState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<ExamPrepState>;
    const papers = Array.isArray(parsed.papers)
      ? parsed.papers
          .map((p) => normalizePaper(p as Partial<ManagedPaper>))
          .filter((p): p is ManagedPaper => p !== null)
      : [];
    return {
      papers,
      quizReports: Array.isArray(parsed.quizReports) ? parsed.quizReports : [],
      wrongAnswers: Array.isArray(parsed.wrongAnswers)
        ? parsed.wrongAnswers
        : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveExamPrepState(next: ExamPrepState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function useExamPrepStore() {
  const [state, setState] = useState<ExamPrepState>(() => loadExamPrepState());

  useEffect(() => {
    const sync = () => setState(loadExamPrepState());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) sync();
    };
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const update = (updater: (prev: ExamPrepState) => ExamPrepState) => {
    const next = updater(loadExamPrepState());
    saveExamPrepState(next);
    setState(next);
  };

  return { state, update };
}
