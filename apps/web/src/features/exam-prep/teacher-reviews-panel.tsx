import { useState } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import type { WrongAnswerItem } from "./store";

interface TeacherReviewsPanelProps {
  wrongAnswers: WrongAnswerItem[];
  onAddWrongAnswer: (item: WrongAnswerItem) => void;
  onUpdateWrongExplanation: (id: string, explanation: string) => void;
  onToggleWrongPublish: (id: string) => void;
  onDeleteWrongAnswer: (id: string) => void;
}

export function TeacherReviewsPanel({
  wrongAnswers,
  onAddWrongAnswer,
  onUpdateWrongExplanation,
  onToggleWrongPublish,
  onDeleteWrongAnswer,
}: TeacherReviewsPanelProps) {
  const [subject, setSubject] = useState("Mathematics");
  const [source, setSource] = useState("");
  const [question, setQuestion] = useState("");
  const [studentAnswer, setStudentAnswer] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [explanation, setExplanation] = useState("");

  const handleAddWrong = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !correctAnswer.trim()) return;
    onAddWrongAnswer({
      id: `wa-${Date.now()}`,
      subject,
      source: source.trim() || "Course Quiz Review",
      question: question.trim(),
      studentAnswer: studentAnswer.trim() || "Common mistake",
      correctAnswer: correctAnswer.trim(),
      teacherExplanation:
        explanation.trim() || "Review this concept in your course notes.",
      publishedToStudents: true,
      reviewedByStudent: false,
    });
    setSource("");
    setQuestion("");
    setStudentAnswer("");
    setCorrectAnswer("");
    setExplanation("");
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddWrong}
        className="space-y-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs"
      >
        <h2 className="text-base font-extrabold text-[var(--sn-text-main)]">
          Add wrong-answer review
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-bg)] px-3 text-sm"
          >
            {["Mathematics", "Science", "English", "ICT", "History"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Source quiz or paper"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-bg)] px-3 text-sm"
          />
          <input
            type="text"
            required
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Question text"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-bg)] px-3 text-sm sm:col-span-2"
          />
          <input
            type="text"
            value={studentAnswer}
            onChange={(e) => setStudentAnswer(e.target.value)}
            placeholder="Common wrong answer"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-bg)] px-3 text-sm"
          />
          <input
            type="text"
            required
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
            placeholder="Correct answer"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-bg)] px-3 text-sm"
          />
          <input
            type="text"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Teacher explanation / tip"
            className="min-h-11 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-bg)] px-3 text-sm sm:col-span-2"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--sn-primary)] px-4 py-2 text-sm font-bold text-white hover:opacity-90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add to student review
        </button>
      </form>

      <div className="space-y-3">
        {wrongAnswers.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--sn-border)] p-6 text-center text-sm text-[var(--sn-text-secondary)]">
            No wrong-answer items yet.
          </p>
        ) : (
          wrongAnswers.map((item) => (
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
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleWrongPublish(item.id)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-[var(--sn-border)] px-3 text-xs font-semibold"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.publishedToStudents ? "Published" : "Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteWrongAnswer(item.id)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-rose-500/30 px-2.5 text-xs font-semibold text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                <div className="rounded-xl bg-rose-500/10 p-2.5 text-rose-700 dark:text-rose-300">
                  <strong>Wrong:</strong> {item.studentAnswer}
                </div>
                <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-700 dark:text-emerald-300">
                  <strong>Correct:</strong> {item.correctAnswer}
                </div>
              </div>
              <input
                type="text"
                value={item.teacherExplanation}
                onChange={(e) =>
                  onUpdateWrongExplanation(item.id, e.target.value)
                }
                aria-label="Teacher explanation"
                className="min-h-10 w-full rounded-xl border border-[var(--sn-border)] bg-[var(--sn-bg)] px-3 text-xs"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
