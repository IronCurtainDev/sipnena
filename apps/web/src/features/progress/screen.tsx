import { useMemo, useState } from "react";
import { AlertTriangle, BarChart3, History } from "lucide-react";
import {
  getCompletedLessonIds,
  getLessonsForCourse,
  resolveActiveStudentId,
  studentHasCourseAccess,
  useCoursesStore,
} from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { formatSubject } from "@/lib/i18n-common";
import {
  ProgressHistoryPanel,
  ProgressMistakesPanel,
} from "./history-mistakes-panels";
import {
  buildMistakeBankFromStore,
  buildQuizHistoryFromStore,
} from "./progress-from-store";
import { PROGRESS_COPY } from "./strings";

export function ProgressAndMistakesScreen({
  defaultTab = "overview",
}: {
  defaultTab?: "overview" | "history" | "mistakes";
}) {
  const [lang, setLang] = useSipNenaLanguage();
  const { store } = useCoursesStore();
  const { toast, showToast } = useToastMessage();
  const copy = PROGRESS_COPY[lang];
  const studentId = resolveActiveStudentId(store.activeStudentId);

  const subjectProgress = useMemo(() => {
    const bySubject = new Map<string, { completed: number; total: number }>();
    for (const c of store.courses.filter(
      (course) =>
        course.status === "published" &&
        studentHasCourseAccess(store, course.id, studentId),
    )) {
      const lessons = getLessonsForCourse(store, c.id, {
        includeDrafts: false,
      });
      const completed = getCompletedLessonIds(store, studentId, c.id).length;
      const cur = bySubject.get(c.subject) ?? { completed: 0, total: 0 };
      bySubject.set(c.subject, {
        completed: cur.completed + completed,
        total: cur.total + lessons.length,
      });
    }
    return [...bySubject.entries()].map(([subject, counts]) => ({
      subject,
      completedUnits: counts.completed,
      totalUnits: counts.total,
      pct:
        counts.total > 0
          ? Math.round((counts.completed / counts.total) * 100)
          : 0,
    }));
  }, [store, studentId]);

  const historyItems = useMemo(
    () => buildQuizHistoryFromStore(store, studentId),
    [store, studentId],
  );
  const mistakeItems = useMemo(
    () => buildMistakeBankFromStore(store, studentId),
    [store, studentId],
  );

  const [tab, setTab] = useState<"overview" | "history" | "mistakes">(
    defaultTab,
  );
  const [retryMode, setRetryMode] = useState(false);
  const [retryAnswers, setRetryAnswers] = useState<Record<string, number>>({});
  const [retrySubmitted, setRetrySubmitted] = useState(false);

  const retryCorrect = mistakeItems.filter(
    (q) => retryAnswers[q.id] === q.correctIndex,
  ).length;

  const mistakesTabLabel = copy.tabMistakes.replace(
    /\(\d+\)/,
    `(${mistakeItems.length})`,
  );

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={copy.pageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "overview", label: copy.tabOverview, icon: BarChart3 },
            { id: "history", label: copy.tabHistory, icon: History },
            {
              id: "mistakes",
              label: mistakesTabLabel,
              icon: AlertTriangle,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition ${
                tab === item.id
                  ? "bg-[var(--sn-primary)] text-white"
                  : "border border-[var(--sn-border)] bg-white text-[var(--sn-text-secondary)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "overview" && (
        <section className="space-y-4 rounded-3xl border border-[var(--sn-border)] bg-white p-5 shadow-xs">
          <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
            {copy.overviewHeading}
          </h2>
          {subjectProgress.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface-muted)] p-4 text-sm text-[var(--sn-text-secondary)]">
              {copy.emptyOverview}
            </p>
          ) : (
            <div className="space-y-4">
              {subjectProgress.map((item) => {
                const subName = formatSubject(lang, item.subject);
                return (
                  <div key={item.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[var(--sn-text-main)]">
                        {subName} ({item.completedUnits}/{item.totalUnits}{" "}
                        {copy.unitsWord})
                      </span>
                      <span className="text-[var(--sn-primary)]">
                        {item.pct}%
                      </span>
                    </div>
                    <ProgressBar value={item.pct} label={subName} />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === "history" && (
        <ProgressHistoryPanel lang={lang} copy={copy} items={historyItems} />
      )}

      {tab === "mistakes" && (
        <ProgressMistakesPanel
          lang={lang}
          copy={copy}
          items={mistakeItems}
          retryMode={retryMode}
          retryAnswers={retryAnswers}
          retrySubmitted={retrySubmitted}
          retryCorrect={retryCorrect}
          onStartRetry={() => {
            setRetryMode(true);
            setRetryAnswers({});
            setRetrySubmitted(false);
          }}
          onSelectAnswer={(id, idx) =>
            setRetryAnswers((prev) => ({ ...prev, [id]: idx }))
          }
          onCheckRetry={() => {
            setRetrySubmitted(true);
            showToast(copy.retryGradedToast);
          }}
        />
      )}
    </SipNenaPortalShell>
  );
}
