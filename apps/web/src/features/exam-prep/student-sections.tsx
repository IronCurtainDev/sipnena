import { CheckCircle2, Circle, FileDown } from "lucide-react";
import { useCoursesStore, type Question } from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import {
  buildPaperCoverHtml,
  buildQuizPaperHtml,
  printHtmlDocument,
} from "./print-paper";
import {
  PAPER_KIND_LABELS,
  type ManagedPaper,
  type PaperKind,
  type WrongAnswerItem,
} from "./store";

export type StudentExamTab = "papers" | "wrong-answers";

interface StudentExamSectionsProps {
  lang: AppLanguage;
  tab: StudentExamTab;
  papers: ManagedPaper[];
  wrongAnswers: WrongAnswerItem[];
  kindFilter: PaperKind | "all";
  onToggleReviewed: (id: string) => void;
}

function emptyCopy(lang: AppLanguage, kind: "papers" | "wrong") {
  if (kind === "papers") {
    return lang === "si"
      ? "තවම පළ කළ පත්‍ර නැත. ගුරුවරයා පළ කළ පසු නැවත බලන්න."
      : lang === "ta"
        ? "இன்னும் வெளியிடப்பட்ட வினாத்தாள்கள் இல்லை. ஆசிரியர் வெளியிட்டதும் மீண்டும் பாருங்கள்."
        : "No published papers yet. Check back after your teacher publishes.";
  }
  return lang === "si"
    ? "තවම වැරදි සමාලෝචන පළ කර නැත."
    : lang === "ta"
      ? "இன்னும் தவறு மீள்பார்வைகள் வெளியிடப்படவில்லை."
      : "No wrong-answer reviews published yet.";
}

export function StudentExamSections({
  lang,
  tab,
  papers,
  wrongAnswers,
  kindFilter,
  onToggleReviewed,
}: StudentExamSectionsProps) {
  const { store } = useCoursesStore();

  if (tab === "papers") {
    const items = papers.filter(
      (p) => p.published && (kindFilter === "all" || p.category === kindFilter),
    );
    if (items.length === 0) {
      return (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-olive)]/40 p-8 text-center text-base text-[var(--sn-text-secondary)]">
          {emptyCopy(lang, "papers")}
        </p>
      );
    }
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {items.map((paper) => (
          <article
            key={paper.id}
            className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 shadow-xs transition duration-200 hover:border-[var(--sn-border-selected)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="rounded-xl bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-semibold text-[var(--sn-primary)]">
                  {PAPER_KIND_LABELS[paper.category]}
                </span>
                <h3 className="text-base font-bold text-[var(--sn-text-main)]">
                  {paper.title}
                </h3>
              </div>
              <span className="shrink-0 rounded-xl bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-semibold text-[var(--sn-primary)]">
                Grade {paper.grade}
              </span>
            </div>
            <p className="text-sm text-[var(--sn-text-secondary)]">
              {paper.subject} · {paper.medium} · {paper.year}
              {paper.term ? ` · ${paper.term}` : ""}
              {paper.province ? ` · ${paper.province}` : ""} · {paper.paperType}{" "}
              · {paper.durationMinutes} min · {paper.totalMarks} marks
            </p>
            {paper.markingSchemeNote ? (
              <p className="rounded-xl bg-[var(--sn-olive)]/50 p-2.5 text-sm text-[var(--sn-text-secondary)]">
                <strong>Marking Scheme:</strong> {paper.markingSchemeNote}
              </p>
            ) : null}
            <button
              type="button"
              onClick={() => {
                const quiz = paper.linkedQuizId
                  ? store.quizzes.find((q) => q.id === paper.linkedQuizId)
                  : undefined;
                if (quiz) {
                  const questions = quiz.questionIds
                    .map((id) => store.questions.find((q) => q.id === id))
                    .filter((q): q is Question => Boolean(q));
                  printHtmlDocument(
                    buildQuizPaperHtml({
                      paper,
                      quiz,
                      questions,
                      lang,
                      includeAnswers: false,
                    }),
                  );
                } else {
                  printHtmlDocument(buildPaperCoverHtml(paper));
                }
              }}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-sm font-bold text-[var(--sn-primary)] transition duration-200 hover:bg-[var(--sn-olive)] motion-reduce:transition-none"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Print / PDF
            </button>
          </article>
        ))}
      </div>
    );
  }

  const publishedWrong = wrongAnswers.filter((w) => w.publishedToStudents);
  if (publishedWrong.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-olive)]/40 p-8 text-center text-base text-[var(--sn-text-secondary)]">
        {emptyCopy(lang, "wrong")}
      </p>
    );
  }
  return (
    <div className="space-y-4">
      {publishedWrong.map((item) => (
        <div
          key={item.id}
          className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 shadow-xs transition duration-200 hover:border-[var(--sn-border-selected)] motion-reduce:transition-none"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-[var(--sn-primary)]">
                {item.subject} · {item.source}
              </span>
              <h3 className="text-base font-bold text-[var(--sn-text-main)]">
                {item.question}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onToggleReviewed(item.id)}
              className={`inline-flex min-h-12 items-center gap-1.5 rounded-xl border px-3 text-sm font-bold transition duration-200 motion-reduce:transition-none ${
                item.reviewedByStudent
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700"
                  : "border-[var(--sn-border)] text-[var(--sn-text-main)] hover:bg-[var(--sn-olive)]"
              }`}
            >
              {item.reviewedByStudent ? (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Reviewed
                </>
              ) : (
                <>
                  <Circle className="h-4 w-4" aria-hidden="true" />
                  Mark as Reviewed
                </>
              )}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-700">
              <strong>Your Answer:</strong> {item.studentAnswer}
            </div>
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-700">
              <strong>Correct Answer:</strong> {item.correctAnswer}
            </div>
          </div>
          <p className="rounded-xl bg-[var(--sn-olive)]/50 p-2.5 text-sm text-[var(--sn-text-secondary)]">
            <strong>Teacher Explanation:</strong> {item.teacherExplanation}
          </p>
        </div>
      ))}
    </div>
  );
}
