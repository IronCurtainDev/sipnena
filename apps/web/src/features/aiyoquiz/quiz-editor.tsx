import { useState } from "react";
import {
  AIYO_SUBJECTS,
  type AiyoGrade,
  type AiyoQuestionInput,
  type AiyoQuizDetail,
} from "@repo/contracts";
import { AiyoBuilderCanvas } from "./builder-canvas";
import { AiyoBuilderContentPanel } from "./builder-content-panel";
import { AiyoBuilderRail } from "./builder-rail";
import {
  blankQuestion,
  toQuestionInput,
  type DraftQuestion,
  type SlidePick,
} from "./draft-question";
import { AiyoEditorChrome } from "./editor-chrome";
import type { AiyoCopy } from "./strings";

type QuizEditorProps = {
  copy: AiyoCopy;
  initial?: AiyoQuizDetail | null;
  busy?: boolean;
  error?: string;
  onCancel: () => void;
  onSave: (input: QuizDraft) => void;
  onPresent: (input: QuizDraft) => void;
};

export type QuizDraft = {
  title: string;
  grade: AiyoGrade;
  subject: (typeof AIYO_SUBJECTS)[number];
  status: "draft" | "ready";
  questions: AiyoQuestionInput[];
};

function fromDetail(
  question: AiyoQuizDetail["questions"][number],
): DraftQuestion {
  return {
    kind: question.kind === "word_cloud" ? "word_cloud" : "mcq",
    prompt: question.prompt,
    options: question.kind === "word_cloud" ? [] : [...question.options],
    correctIndex: question.correctIndex,
    explanation: question.explanation ?? "",
    timeLimitSeconds: question.timeLimitSeconds,
    maxPoints: question.maxPoints,
    minPoints: question.minPoints,
    fasterAnswers: question.fasterAnswers,
  };
}

export function AiyoQuizEditor({
  copy,
  initial,
  busy,
  error,
  onCancel,
  onSave,
  onPresent,
}: QuizEditorProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [grade, setGrade] = useState<AiyoGrade>(initial?.grade ?? 8);
  const [subject, setSubject] = useState<(typeof AIYO_SUBJECTS)[number]>(
    initial?.subject ?? "Science",
  );
  const [questions, setQuestions] = useState<DraftQuestion[]>(
    initial?.questions.map(fromDetail) ?? [blankQuestion()],
  );
  const [selected, setSelected] = useState<SlidePick>({
    kind: "question",
    index: 0,
  });
  const [notice, setNotice] = useState("");

  const questionIndex =
    selected.kind === "question" ? selected.index : selected.after;
  const current = questions[questionIndex] ?? questions[0];

  const updateSelected = (patch: Partial<DraftQuestion>) => {
    if (selected.kind !== "question") return;
    setQuestions((prev) =>
      prev.map((question, index) =>
        index === selected.index ? { ...question, ...patch } : question,
      ),
    );
  };

  const build = (
    status: "draft" | "ready",
    titleOverride?: string,
  ): QuizDraft | null => {
    const cleaned = questions
      .map(toQuestionInput)
      .filter((question): question is AiyoQuestionInput => question !== null);
    const titled = (titleOverride ?? title).trim();
    if (!titled || !cleaned.length) return null;
    return {
      title: titled,
      grade,
      subject,
      status,
      questions: cleaned,
    };
  };

  const present = () => {
    const titled = title.trim() || "Untitled quiz";
    if (!title.trim()) setTitle(titled);
    const ready = build("ready", titled);
    if (!ready) {
      setNotice("Add a question with a prompt and two options.");
      return;
    }
    setNotice("");
    onPresent(ready);
  };

  return (
    <div
      className="aiyo-slide fixed inset-0 z-50 flex flex-col"
      data-testid="aiyoquiz-editor"
    >
      <AiyoEditorChrome
        copy={copy}
        title={title}
        grade={grade}
        subject={subject}
        busy={busy}
        onTitle={setTitle}
        onGrade={setGrade}
        onSubject={setSubject}
        onBack={onCancel}
        onDraft={() => {
          const draft = build("draft");
          if (draft) onSave(draft);
        }}
        onPresent={present}
      />
      {notice || error ? (
        <p
          className="border-b border-[var(--as-line)] bg-white px-4 py-2 text-sm text-red-700"
          role="alert"
        >
          {notice || error}
        </p>
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <AiyoBuilderRail
          copy={copy}
          questions={questions}
          selected={selected}
          onSelect={setSelected}
          onChange={setQuestions}
        />
        {current ? (
          <AiyoBuilderCanvas
            question={current}
            mode={selected.kind === "board" ? "board" : "question"}
          />
        ) : null}
        {selected.kind === "question" && current ? (
          <AiyoBuilderContentPanel
            copy={copy}
            question={current}
            onChange={updateSelected}
          />
        ) : (
          <aside className="hidden w-[22rem] shrink-0 border-l border-[var(--as-line)] bg-white p-5 text-sm text-[var(--as-muted)] lg:block">
            This leaderboard appears after the pick-answer question. Scores show
            here while you present.
          </aside>
        )}
      </div>
    </div>
  );
}
