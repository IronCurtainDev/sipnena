import { useState } from "react";
import { AlertCircle, FileCheck2 } from "lucide-react";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import {
  PAPER_KIND_LABELS,
  PAPER_KINDS,
  useExamPrepStore,
  type PaperKind,
} from "@/features/exam-prep/store";
import {
  StudentExamSections,
  type StudentExamTab,
} from "@/features/exam-prep/student-sections";

export function ExamPrepHubScreen() {
  const [lang, setLang] = useSipNenaLanguage();
  const [tab, setTab] = useState<StudentExamTab>("papers");
  const [kindFilter, setKindFilter] = useState<PaperKind | "all">("all");
  const { state, update } = useExamPrepStore();

  const title =
    lang === "si"
      ? "විභාග සූදානම"
      : lang === "ta"
        ? "பரீட்சை ஆயத்தம்"
        : "Exam Prep";

  const paperCount = state.papers.filter((p) => p.published).length;
  const wrongCount = state.wrongAnswers.filter(
    (w) => w.publishedToStudents,
  ).length;

  const mainTabs: {
    id: StudentExamTab;
    label: string;
    count: number;
    icon: typeof FileCheck2;
  }[] = [
    {
      id: "papers",
      label:
        lang === "si"
          ? "ප්‍රශ්න පත්‍ර"
          : lang === "ta"
            ? "வினாத்தாள்கள்"
            : "All Papers",
      count: paperCount,
      icon: FileCheck2,
    },
    {
      id: "wrong-answers",
      label:
        lang === "si"
          ? "වැරදි සමාලෝචනය"
          : lang === "ta"
            ? "தவறுகள் மீள்பார்வை"
            : "Wrong Answer Review",
      count: wrongCount,
      icon: AlertCircle,
    },
  ];

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={title}
      roleOverride="student"
    >
      <div className="space-y-6" data-testid="student-exam-prep">
        <p className="text-sm text-[var(--sn-text-secondary)]">
          {lang === "si"
            ? "ගුරුවරු පළ කළ සියලු පත්‍ර වර්ග එක තැනකින්."
            : lang === "ta"
              ? "ஆசிரியர் வெளியிட்ட அனைத்து வினாத்தாள் வகைகளும் இங்கே."
              : "Past, semester, model, practice, and quiz papers from your teachers — in one place."}
        </p>

        <div className="flex flex-wrap gap-2">
          {mainTabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-bold ${
                  active
                    ? "border-[var(--sn-primary)] bg-[var(--sn-primary)] text-white"
                    : "border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label} ({item.count})
              </button>
            );
          })}
        </div>

        {tab === "papers" ? (
          <div className="flex flex-wrap gap-2">
            <KindChip
              active={kindFilter === "all"}
              label={`All (${paperCount})`}
              onClick={() => setKindFilter("all")}
            />
            {PAPER_KINDS.map((kind) => (
              <KindChip
                key={kind}
                active={kindFilter === kind}
                label={`${PAPER_KIND_LABELS[kind]} (${state.papers.filter((p) => p.published && p.category === kind).length})`}
                onClick={() => setKindFilter(kind)}
              />
            ))}
          </div>
        ) : null}

        <StudentExamSections
          lang={lang}
          tab={tab}
          papers={state.papers}
          wrongAnswers={state.wrongAnswers}
          kindFilter={kindFilter}
          onToggleReviewed={(id) =>
            update((prev) => ({
              ...prev,
              wrongAnswers: prev.wrongAnswers.map((w) =>
                w.id === id
                  ? { ...w, reviewedByStudent: !w.reviewedByStudent }
                  : w,
              ),
            }))
          }
        />
      </div>
    </SipNenaPortalShell>
  );
}

function KindChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-10 rounded-xl border px-3 text-xs font-bold ${
        active
          ? "border-[var(--sn-primary)] bg-[var(--sn-primary)] text-white"
          : "border-[var(--sn-border)] bg-[var(--sn-surface)] text-[var(--sn-text-main)]"
      }`}
    >
      {label}
    </button>
  );
}
