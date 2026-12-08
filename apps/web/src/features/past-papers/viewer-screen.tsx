import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useOptionalRouteParam } from "@/lib/route-params";
import { ArrowLeft, Clock, Pause, Play, RotateCcw } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { usePrototypeState } from "@/lib/prototype-state";
import { McqAnswerSheet } from "./mcq-sheet";
import { PAST_PAPERS, type PastPaperItem } from "./mock-data";
import { PartTwoSection } from "./part-two-section";
import { PAST_PAPERS_COPY } from "./strings";
import { PastPaperNotFound } from "./viewer-not-found";

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function PastPaperViewerBody({ paper }: { paper: PastPaperItem }) {
  const { state, toggleBookmark } = usePrototypeState();
  const { toast, showToast } = useToastMessage();
  const copy = PAST_PAPERS_COPY;
  const showMcq = paper.paperType === "Part I MCQ" && paper.mcqs.length > 0;
  const showPartTwo =
    paper.paperType === "Part II Structured & Essay" &&
    paper.partTwo.length > 0;

  const [mode, setMode] = useState<"exam" | "practice">("practice");
  const [secondsLeft, setSecondsLeft] = useState(paper.durationMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [graded, setGraded] = useState(false);
  const [openSchemes, setOpenSchemes] = useState<Record<string, boolean>>({});
  const [showAllSchemes, setShowAllSchemes] = useState(false);

  useEffect(() => {
    if (mode !== "exam" || !timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [mode, timerRunning]);

  const toggleAllSchemes = () => {
    const next = !showAllSchemes;
    setShowAllSchemes(next);
    const updated: Record<string, boolean> = {};
    paper.partTwo.forEach((q) => {
      updated[q.id] = next;
    });
    setOpenSchemes(updated);
  };

  return (
    <NenaLokaPortalShell
      title={paper.title}
      roleOverride="student"
      toastMessage={toast}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/student/past-papers"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-[var(--nl-primary)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{copy.backLink}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-2 shadow-xs">
          <div className="inline-flex rounded-xl bg-[var(--nl-surface-muted)] p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("practice");
                setTimerRunning(false);
              }}
              className={`min-h-10 rounded-lg px-3 py-1.5 ${
                mode === "practice"
                  ? "bg-[var(--nl-primary)] text-white"
                  : "text-[var(--nl-text-secondary)]"
              }`}
            >
              {copy.practiceMode}
            </button>
            <button
              type="button"
              onClick={() => setMode("exam")}
              className={`min-h-10 rounded-lg px-3 py-1.5 ${
                mode === "exam"
                  ? "bg-[var(--nl-primary)] text-white"
                  : "text-[var(--nl-text-secondary)]"
              }`}
            >
              {copy.examMode}
            </button>
          </div>

          {mode === "exam" ? (
            <div className="flex items-center gap-1.5 pl-1">
              <Clock className="h-4 w-4 text-[var(--nl-primary)]" />
              <span className="font-mono text-sm font-extrabold text-[var(--nl-text-main)]">
                {formatClock(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                aria-label={copy.examMode}
                className="rounded-lg bg-[var(--nl-olive)] p-1.5 text-[var(--nl-primary)]"
              >
                {timerRunning ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(paper.durationMinutes * 60);
                }}
                aria-label={copy.resetBtn}
                className="rounded-lg bg-slate-100 p-1.5 text-slate-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <span className="px-2 text-xs font-semibold text-emerald-700">
              {copy.untimedLabel}
            </span>
          )}
        </div>
      </div>

      {showMcq ? (
        <McqAnswerSheet
          mcqs={paper.mcqs}
          answers={answers}
          graded={graded}
          bookmarkedIds={state.bookmarkedIds}
          onSelectAnswer={(qId, idx) =>
            setAnswers((prev) => ({ ...prev, [qId]: idx }))
          }
          onToggleBookmark={(qId) => {
            const saved = state.bookmarkedIds.includes(qId);
            toggleBookmark(qId);
            showToast(saved ? copy.removedToast : copy.savedToast);
          }}
          onGrade={() => {
            setGraded(true);
            showToast(copy.gradedToast);
          }}
          onReset={() => {
            setAnswers({});
            setGraded(false);
          }}
        />
      ) : null}

      {showPartTwo ? (
        <PartTwoSection
          questions={paper.partTwo}
          openSchemes={openSchemes}
          showAllSchemes={showAllSchemes}
          onToggleOne={(id) =>
            setOpenSchemes((prev) => ({ ...prev, [id]: !prev[id] }))
          }
          onToggleAll={toggleAllSchemes}
        />
      ) : null}
    </NenaLokaPortalShell>
  );
}

export function PastPaperViewerScreen() {
  const paperId = useOptionalRouteParam("paperId");
  const paper = PAST_PAPERS.find((p) => p.id === paperId);
  if (!paper) return <PastPaperNotFound />;
  return <PastPaperViewerBody key={paper.id} paper={paper} />;
}
