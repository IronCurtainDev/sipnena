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
      (p) =>
        p.published && (kindFilter === "all" || p.category === kindFilter),
    );
    if (items.length === 0) {
      return (
        <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
          No published papers yet. Check back after your teacher publishes.
        </p>
      );
    }
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((paper) => (
          <article
            key={paper.id}
            className="space-y-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-semibold text-[var(--sn-primary)]">
                  {PAPER_KIND_LABELS[paper.category]}
                </span>
                <h3 className="text-base font-bold text-[var(--sn-text-main)]">
                  {paper.title}
                </h3>
              </div>
              <span className="shrink-0 rounded-full bg-[var(--sn-olive)] px-2.5 py-0.5 text-xs font-semibold text-[var(--sn-primary)]">
                Grade {paper.grade}
              </span>
            </div>
            <p className="text-xs text-[var(--sn-text-secondary)]">
              {paper.subject} · {paper.medium} · {paper.year}
              {paper.term ? ` · ${paper.term}` : ""}
              {paper.province ? ` · ${paper.province}` : ""} · {paper.paperType} ·{" "}
              {paper.durationMinutes} min · {paper.totalMarks} marks
            </p>
            {paper.markingSchemeNote ? (
              <p className="rounded-xl bg-[var(--sn-bg)] p-2.5 text-xs text-[var(--sn-text-secondary)]">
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
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:bg-[var(--sn-olive)]"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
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
      <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
        No wrong-answer reviews published yet.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {publishedWrong.map((item) => (
        <div
          key={item.id}
          className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-[var(--sn-primary)]">
                {item.subject} · {item.source}
              </span>
              <h3 className="text-sm font-bold text-[var(--sn-text-main)]">
                {item.question}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onToggleReviewed(item.id)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold ${
                item.reviewedByStudent
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-[var(--sn-border)] text-[var(--sn-text-main)]"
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
          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-700 dark:text-rose-300">
              <strong>Your Answer:</strong> {item.studentAnswer}
            </div>
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-700 dark:text-emerald-300">
              <strong>Correct Answer:</strong> {item.correctAnswer}
            </div>
          </div>
          <p className="rounded-xl bg-[var(--sn-bg)] p-2.5 text-xs text-[var(--sn-text-secondary)]">
            <strong>Teacher Explanation:</strong> {item.teacherExplanation}
          </p>
        </div>
      ))}
    </div>
  );
}
