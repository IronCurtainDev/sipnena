import { useState } from "react";
import type {
  AiyoGrade,
  AiyoLearnerGroup,
  AiyoQuizDetail,
} from "@repo/contracts";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { AiyoBuilderCanvas } from "./builder-canvas";
import { AiyoBuilderContentPanel } from "./builder-content-panel";
import { AiyoBuilderRail } from "./builder-rail";
import {
  blankQuestion,
  fromDetailQuestion,
  validateQuizDraft,
  type DraftQuestion,
  type QuizDraft,
  type SlidePick,
} from "./draft-question";
import { AiyoEditorChrome } from "./editor-chrome";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";
import type { AiyoSubject } from "./types";
import { DEFAULT_SCHOOL_GRADE, defaultSubjectFor } from "./catalogue";

export type { QuizDraft };

type QuizEditorProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  initial?: AiyoQuizDetail | null;
  busy?: boolean;
  error?: string;
  onCancel: () => void;
  onSave: (input: QuizDraft) => void;
  onPresent: (input: QuizDraft) => void;
};

export function AiyoQuizEditor({
  copy,
  studio,
  initial,
  busy,
  error,
  onCancel,
  onSave,
  onPresent,
}: QuizEditorProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [grade, setGrade] = useState<AiyoGrade>(
    initial?.grade ?? DEFAULT_SCHOOL_GRADE,
  );
  const [learnerGroup, setLearnerGroup] = useState<AiyoLearnerGroup>(
    initial?.learnerGroup ?? "school",
  );
  const [subject, setSubject] = useState<AiyoSubject>(
    initial?.subject ??
      defaultSubjectFor(
        initial?.learnerGroup ?? "school",
        DEFAULT_SCHOOL_GRADE,
      ),
  );
  const [status, setStatus] = useState<"draft" | "ready">(
    initial?.status ?? "draft",
  );
  const [questions, setQuestions] = useState<DraftQuestion[]>(
    initial?.questions.map(fromDetailQuestion) ?? [blankQuestion()],
  );
  const [selected, setSelected] = useState<SlidePick>({
    kind: "question",
    index: 0,
  });
  const [mobileTab, setMobileTab] = useState<"edit" | "preview" | "slides">(
    "edit",
  );
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [notice, setNotice] = useState("");

  const questionIndex =
    selected.kind === "question" ? selected.index : selected.after;
  const current = questions[questionIndex] ?? questions[0];

  const updateSelected = (patch: Partial<DraftQuestion>) => {
    if (selected.kind !== "question") return;
    setDirty(true);
    setNotice("");
    setQuestions((prev) =>
      prev.map((question, index) =>
        index === selected.index ? { ...question, ...patch } : question,
      ),
    );
  };

  const applyTimingToAll = () => {
    if (!current) return;
    setDirty(true);
    setQuestions((prev) =>
      prev.map((q) => ({
        ...q,
        timeLimitSeconds: current.timeLimitSeconds,
        ...(q.kind === "mcq" && current.kind === "mcq"
          ? {
              maxPoints: current.maxPoints,
              minPoints: current.minPoints,
              fasterAnswers: current.fasterAnswers,
            }
          : {}),
      })),
    );
  };

  const submit = (targetStatus: "draft" | "ready", presentMode: boolean) => {
    const result = validateQuizDraft({
      title,
      grade,
      learnerGroup,
      subject,
      status: targetStatus,
      questions,
      fallbackUntitled: presentMode,
    });
    if (!result.ok) {
      if (result.slideIndex !== undefined) {
        setSelected({ kind: "question", index: result.slideIndex });
        setMobileTab("edit");
      }
      setNotice(result.message);
      return;
    }
    if (presentMode && !title.trim()) setTitle(result.titled);
    setNotice("");
    if (presentMode) onPresent(result.draft);
    else onSave(result.draft);
  };

  return (
    <div
      className="aiyo-slide fixed inset-0 z-50 flex flex-col"
      data-testid="aiyoquiz-editor"
    >
      <AiyoEditorChrome
        copy={copy}
        studio={studio}
        title={title}
        grade={grade}
        learnerGroup={learnerGroup}
        subject={subject}
        status={status}
        dirty={dirty}
        busy={busy}
        onTitle={(next) => {
          setTitle(next);
          setDirty(true);
          setNotice("");
        }}
        onGrade={(next) => {
          setGrade(next);
          setSubject(defaultSubjectFor(learnerGroup, next));
          setDirty(true);
        }}
        onLearnerGroup={(next) => {
          setLearnerGroup(next);
          const nextGrade =
            next === "adult"
              ? DEFAULT_SCHOOL_GRADE
              : grade || DEFAULT_SCHOOL_GRADE;
          if (next === "adult") setGrade(DEFAULT_SCHOOL_GRADE);
          setSubject(defaultSubjectFor(next, nextGrade));
          setDirty(true);
        }}
        onSubject={(next) => {
          setSubject(next);
          setDirty(true);
        }}
        onStatus={(next) => {
          setStatus(next);
          setDirty(true);
        }}
        onBack={() => (dirty ? setConfirmDiscard(true) : onCancel())}
        onSave={() => submit(status, false)}
        onPresent={() => submit("ready", true)}
      />

      {notice || error ? (
        <p
          className="border-b border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-800"
          role="alert"
        >
          {notice || error}
        </p>
      ) : null}

      <div className="flex border-b border-[var(--as-line)] bg-white px-3 py-2 lg:hidden">
        <div
          role="tablist"
          className="grid w-full grid-cols-3 gap-1 rounded-xl bg-[var(--as-stage)] p-1"
        >
          {(
            [
              ["slides", `${studio.slidesTab} (${questions.length})`],
              ["edit", studio.editTab],
              ["preview", studio.previewTab],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={mobileTab === tab}
              onClick={() => setMobileTab(tab)}
              className={`min-h-10 rounded-lg text-xs font-bold ${
                mobileTab === tab
                  ? "bg-white text-[var(--as-ink)] shadow-xs"
                  : "text-[var(--as-muted)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col pb-20 lg:flex-row lg:pb-0">
        <div
          className={`${
            mobileTab === "slides" ? "flex min-h-0 flex-1" : "hidden"
          } lg:flex lg:flex-none`}
        >
          <AiyoBuilderRail
            copy={copy}
            studio={studio}
            questions={questions}
            selected={selected}
            onSelect={(pick) => {
              setSelected(pick);
              if (mobileTab === "slides") setMobileTab("edit");
            }}
            onChange={(next) => {
              setQuestions(next);
              setDirty(true);
              setNotice("");
            }}
          />
        </div>

        {current ? (
          <div
            className={`${
              mobileTab === "preview" ? "flex min-h-0 flex-1" : "hidden"
            } lg:flex lg:min-w-0 lg:flex-1`}
          >
            <AiyoBuilderCanvas
              copy={copy}
              studio={studio}
              question={current}
              slideNumber={questionIndex + 1}
              totalSlides={questions.length}
              mode={selected.kind === "board" ? "board" : "question"}
              onChange={updateSelected}
            />
          </div>
        ) : null}

        <div
          className={`${
            mobileTab === "edit" ? "flex min-h-0 flex-1" : "hidden"
          } lg:flex lg:flex-none`}
        >
          {selected.kind === "question" && current ? (
            <AiyoBuilderContentPanel
              copy={copy}
              studio={studio}
              question={current}
              slideCount={questions.length}
              onChange={updateSelected}
              onApplyTimingAll={applyTimingToAll}
            />
          ) : (
            <aside className="w-full shrink-0 border-l border-[var(--as-line)] bg-white p-5 pb-24 text-sm text-[var(--as-muted)] lg:w-[24rem] lg:pb-5">
              {studio.leaderboardNote}
            </aside>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title={studio.discardTitle}
        description={studio.discardDescription}
        confirmLabel={studio.discardConfirm}
        destructive
        onConfirm={() => {
          onCancel();
          return true;
        }}
      />
    </div>
  );
}
