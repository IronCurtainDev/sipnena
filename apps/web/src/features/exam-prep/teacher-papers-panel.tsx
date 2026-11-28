import { useMemo, useState } from "react";
import {
  pickLocalized,
  useCoursesStore,
  type Quiz,
} from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import {
  buildPaperCoverHtml,
  buildQuizPaperHtml,
  printHtmlDocument,
} from "./print-paper";
import {
  TeacherPaperForm,
  type PaperFormState,
} from "./teacher-paper-form";
import { PaperKindFilters, PaperRow } from "./teacher-paper-list";
import type { ManagedPaper, PaperKind } from "./store";

interface TeacherPapersPanelProps {
  lang: AppLanguage;
  papers: ManagedPaper[];
  onAdd: (paper: ManagedPaper) => void;
  onTogglePublish: (id: string) => void;
  onDelete: (id: string) => void;
  onMarkPrinted: (id: string) => void;
}

const INITIAL_FORM: PaperFormState = {
  title: "",
  category: "past-paper",
  subject: "Mathematics",
  grade: 11,
  year: new Date().getFullYear(),
  term: "Term 1",
  province: "Western Province",
  medium: "English",
  paperType: "Full Paper",
  durationMinutes: 120,
  totalMarks: 100,
  markingSchemeNote: "",
  linkedQuizId: "",
};

export function TeacherPapersPanel({
  lang,
  papers,
  onAdd,
  onTogglePublish,
  onDelete,
  onMarkPrinted,
}: TeacherPapersPanelProps) {
  const { store } = useCoursesStore();
  const [kindFilter, setKindFilter] = useState<PaperKind | "all">("all");
  const [form, setFormState] = useState<PaperFormState>(INITIAL_FORM);
  const quizzes = store.quizzes;

  const setForm = (patch: Partial<PaperFormState>) =>
    setFormState((prev) => ({ ...prev, ...patch }));

  const filtered = useMemo(
    () =>
      kindFilter === "all"
        ? papers
        : papers.filter((p) => p.category === kindFilter),
    [kindFilter, papers],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const needsTerm = form.category === "semester-paper";
    onAdd({
      id: `${form.category}-${Date.now()}`,
      category: form.category,
      title: form.title.trim(),
      subject: form.subject,
      grade: form.grade,
      year: form.year,
      term: needsTerm ? form.term : undefined,
      province: needsTerm
        ? form.province.trim() || "Western Province"
        : undefined,
      medium: form.medium,
      paperType: form.paperType,
      durationMinutes: form.durationMinutes,
      totalMarks: form.totalMarks,
      markingSchemeNote:
        form.markingSchemeNote.trim() || "Marking scheme attached.",
      linkedQuizId: form.linkedQuizId || undefined,
      published: true,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setFormState({ ...INITIAL_FORM, category: form.category });
  };

  const printPaper = (paper: ManagedPaper, includeAnswers: boolean) => {
    const quiz = paper.linkedQuizId
      ? quizzes.find((q) => q.id === paper.linkedQuizId)
      : undefined;
    if (quiz) {
      const questions = quiz.questionIds
        .map((id) => store.questions.find((q) => q.id === id))
        .filter((q): q is NonNullable<typeof q> => Boolean(q));
      printHtmlDocument(
        buildQuizPaperHtml({ paper, quiz, questions, lang, includeAnswers }),
      );
    } else {
      printHtmlDocument(buildPaperCoverHtml(paper));
    }
    onMarkPrinted(paper.id);
  };

  return (
    <div className="space-y-6">
      <TeacherPaperForm
        lang={lang}
        quizzes={quizzes}
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
      />
      <PaperKindFilters
        papers={papers}
        kindFilter={kindFilter}
        onChange={setKindFilter}
      />
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
            No papers yet. Add one above — any kind in one list.
          </p>
        ) : (
          filtered.map((paper) => (
            <PaperRow
              key={paper.id}
              paper={paper}
              quizTitle={
                paper.linkedQuizId
                  ? quizLabel(
                      quizzes.find((q) => q.id === paper.linkedQuizId),
                      lang,
                    )
                  : undefined
              }
              onTogglePublish={() => onTogglePublish(paper.id)}
              onDelete={() => onDelete(paper.id)}
              onPrint={() => printPaper(paper, false)}
              onPrintAnswers={() => printPaper(paper, true)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function quizLabel(quiz: Quiz | undefined, lang: AppLanguage): string {
  if (!quiz) return "Missing quiz";
  return `${pickLocalized(quiz.title, lang)} · G${quiz.grade ?? "?"}`;
}
