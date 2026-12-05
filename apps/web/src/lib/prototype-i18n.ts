import type { PrototypeBankSlip, PrototypeDoubt } from "./prototype-seed";
import type { TeacherLessonDraft, TeacherQuizDraft } from "./prototype-seed";

const SLIP_COURSE_TITLES: Record<string, string> = {
  "slip-101": "Grade 8 Science: Full Year Masterclass",
  "slip-102": "G.C.E. O/L Mathematics Past Paper Clinic",
  "slip-103": "Grade 9 Term 2 Science + Maths Bundle",
};

const BANK_NAMES: Record<string, string> = {
  "Bank of Ceylon (BOC)": "Bank of Ceylon (BOC)",
  "Commercial Bank of Ceylon": "Commercial Bank of Ceylon",
  "Sampath Bank": "Sampath Bank",
};

const DOUBT_TEXTS: Record<
  string,
  {
    lessonTitle: string;
    question: string;
    createdAt: string;
    replyText?: string;
    repliedAt?: string;
  }
> = {
  "doubt-1": {
    lessonTitle: "Mirrors & Image Formation",
    question:
      "If an object is placed between the focal point (F) and pole (P) of a concave mirror, why is the image virtual and upright?",
    createdAt: "2 hours ago",
    replyText:
      "When the object is inside the focal length (between F and P), reflected rays diverge and appear to meet behind the mirror, forming an enlarged upright virtual image.",
    repliedAt: "45 mins ago",
  },
  "doubt-2": {
    lessonTitle: "Quadratic Equations & Graphs",
    question:
      "In 2022 O/L Part II Question 3(b), should we give the roots of x² - 5x + 3 = 0 rounded to 1 decimal place using the graph or formula?",
    createdAt: "4 hours ago",
  },
  "doubt-3": {
    lessonTitle: "Logic Gates & Truth Tables",
    question:
      "How do I quickly draw a NAND gate equivalent of an OR gate for structured essay questions?",
    createdAt: "Yesterday",
    replyText:
      "Invert both inputs A and B using two single-input NAND gates, then feed those two outputs into a third NAND gate (De Morgan's law).",
    repliedAt: "Yesterday",
  },
};

const LESSON_TITLES: Record<string, string> = {
  "tl-1": "Unit 7.1 — Laws of Reflection & Plane Mirrors",
  "tl-2": "O/L Circle Theorems — Angle at the Centre",
};

const QUIZ_TITLES: Record<string, string> = {
  "tq-1": "Term 2 Checkpoint — Light & Mirrors",
};

const RELATIVE_TIME_LABELS: Record<string, string> = {
  "Just now": "Just now",
  "Today, 10:42 AM": "Today, 10:42 AM",
  "Yesterday, 4:15 PM": "Yesterday, 4:15 PM",
  "2 days ago": "2 days ago",
  Yesterday: "Yesterday",
};

export function localizeSlipCourseTitle(slip: PrototypeBankSlip): string {
  return SLIP_COURSE_TITLES[slip.id] ?? slip.courseTitle;
}

export function localizeBankName(bankName: string): string {
  return BANK_NAMES[bankName] ?? bankName;
}

export function localizeTimestamp(value: string): string {
  return RELATIVE_TIME_LABELS[value] ?? value;
}

export function localizeDoubt(d: PrototypeDoubt) {
  const entry = DOUBT_TEXTS[d.id];
  return {
    lessonTitle: entry ? entry.lessonTitle : d.lessonTitle,
    question: entry ? entry.question : d.question,
    createdAt: entry ? entry.createdAt : localizeTimestamp(d.createdAt),
    replyText: entry?.replyText ?? d.reply?.text ?? "",
    repliedAt:
      entry?.repliedAt ?? (d.reply ? localizeTimestamp(d.reply.repliedAt) : ""),
  };
}

export function localizeTeacherLessonTitle(lesson: TeacherLessonDraft): string {
  return LESSON_TITLES[lesson.id] ?? lesson.title;
}

export function localizeTeacherQuizTitle(quiz: TeacherQuizDraft): string {
  return QUIZ_TITLES[quiz.id] ?? quiz.title;
}
