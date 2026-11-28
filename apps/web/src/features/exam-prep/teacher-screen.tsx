import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  AlertCircle,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  Library,
} from "lucide-react";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { useCoursesStore } from "@/data/courses";
import { QuizWorkspace } from "@/features/teacher/quiz-workspace";
import { useExamPrepStore } from "./store";
import { TeacherPapersPanel } from "./teacher-papers-panel";
import { TeacherReviewsPanel } from "./teacher-reviews-panel";

export type ExamPrepTeacherTab = "papers" | "quizzes" | "bank" | "reviews";

const TABS: {
  id: ExamPrepTeacherTab;
  label: string;
  icon: typeof FileCheck2;
}[] = [
  { id: "papers", label: "Papers", icon: FileCheck2 },
  { id: "quizzes", label: "Quizzes", icon: ClipboardList },
  { id: "bank", label: "Question Bank", icon: Library },
  { id: "reviews", label: "Wrong Answers", icon: AlertCircle },
];

function parseTab(raw: unknown): ExamPrepTeacherTab {
  if (
    raw === "quizzes" ||
    raw === "bank" ||
    raw === "reviews" ||
    raw === "papers"
  ) {
    return raw;
  }
  return "papers";
}

function tabFromSearch(search: unknown): ExamPrepTeacherTab {
  if (!search || typeof search !== "object" || !("tab" in search)) {
    return "papers";
  }
  return parseTab(Reflect.get(search, "tab"));
}

export function TeacherExamPrepScreen() {
  const lang = "en" as const;
  const setLang = () => {};
  const navigate = useNavigate();
  const tab = tabFromSearch(useSearch({ strict: false }));
  const { state, update } = useExamPrepStore();
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();

  const setTab = (next: ExamPrepTeacherTab) => {
    void navigate({
      to: "/teacher/exam-prep",
      search: next === "papers" ? {} : { tab: next },
      replace: true,
    });
  };

  const counts: Record<ExamPrepTeacherTab, number> = {
    papers: state.papers.length,
    quizzes: store.quizzes.length,
    bank: store.questions.length,
    reviews: state.wrongAnswers.length,
  };

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title="Exam Prep"
      roleOverride="teacher"
      toastMessage={toast}
    >
      <div className="space-y-5" data-testid="teacher-exam-prep">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-4">
          <p className="text-sm text-[var(--sn-text-secondary)]">
            One place for papers of every kind, quizzes, the question bank, and
            wrong-answer reviews. Print or save as PDF from the browser.
          </p>
          <Link
            to="/exam-prep"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-bold text-[var(--sn-primary)] hover:border-[var(--sn-primary)]"
          >
            Preview student view
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                data-testid={`teacher-exam-prep-tab-${item.id}`}
                className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-bold transition ${
                  active
                    ? "border-[var(--sn-primary)] bg-[var(--sn-primary)] text-white"
                    : "border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)] hover:border-[var(--sn-primary)]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
                <span className="rounded-full bg-black/15 px-2 py-0.5 text-xs">
                  {counts[item.id]}
                </span>
              </button>
            );
          })}
        </div>

        {tab === "papers" ? (
          <TeacherPapersPanel
            lang={lang}
            papers={state.papers}
            onAdd={(paper) =>
              update((prev) => ({ ...prev, papers: [paper, ...prev.papers] }))
            }
            onTogglePublish={(id) =>
              update((prev) => ({
                ...prev,
                papers: prev.papers.map((p) =>
                  p.id === id ? { ...p, published: !p.published } : p,
                ),
              }))
            }
            onDelete={(id) =>
              update((prev) => ({
                ...prev,
                papers: prev.papers.filter((p) => p.id !== id),
              }))
            }
            onMarkPrinted={(id) =>
              update((prev) => ({
                ...prev,
                papers: prev.papers.map((p) =>
                  p.id === id
                    ? {
                        ...p,
                        lastPrintedAt: new Date().toISOString().slice(0, 10),
                      }
                    : p,
                ),
              }))
            }
          />
        ) : null}

        {tab === "quizzes" || tab === "bank" ? (
          <QuizWorkspace
            lang={lang}
            showToast={showToast}
            embedTab={tab}
            initialTab={tab}
          />
        ) : null}

        {tab === "reviews" ? (
          <TeacherReviewsPanel
            wrongAnswers={state.wrongAnswers}
            onAddWrongAnswer={(item) =>
              update((prev) => ({
                ...prev,
                wrongAnswers: [item, ...prev.wrongAnswers],
              }))
            }
            onUpdateWrongExplanation={(id, teacherExplanation) =>
              update((prev) => ({
                ...prev,
                wrongAnswers: prev.wrongAnswers.map((w) =>
                  w.id === id ? { ...w, teacherExplanation } : w,
                ),
              }))
            }
            onToggleWrongPublish={(id) =>
              update((prev) => ({
                ...prev,
                wrongAnswers: prev.wrongAnswers.map((w) =>
                  w.id === id
                    ? { ...w, publishedToStudents: !w.publishedToStudents }
                    : w,
                ),
              }))
            }
            onDeleteWrongAnswer={(id) =>
              update((prev) => ({
                ...prev,
                wrongAnswers: prev.wrongAnswers.filter((w) => w.id !== id),
              }))
            }
          />
        ) : null}
      </div>
    </SipNenaPortalShell>
  );
}
