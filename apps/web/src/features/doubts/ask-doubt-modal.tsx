import { useState, type FormEvent } from "react";
import { Send, X } from "lucide-react";
import { DOUBTS_COPY } from "./strings";

interface AskDoubtModalProps {
  isOpen: boolean;
  defaultCourseId?: string;
  courseOptions?: Array<{ id: string; title: string }>;
  onClose: () => void;
  onSubmit: (payload: { question: string; courseId: string }) => void;
}

export function AskDoubtModal({
  isOpen,
  defaultCourseId = "",
  courseOptions = [],
  onClose,
  onSubmit,
}: AskDoubtModalProps) {
  const copy = DOUBTS_COPY;
  const [courseId, setCourseId] = useState(defaultCourseId);
  const [question, setQuestion] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const selected = courseId || defaultCourseId || courseOptions[0]?.id || "";
    if (!question.trim() || !selected) return;
    onSubmit({ question: question.trim(), courseId: selected });
    setQuestion("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ask-doubt-title"
        className="relative w-full max-w-lg rounded-3xl border border-[var(--nl-border)] bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.closeModalAria}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        <h3
          id="ask-doubt-title"
          className="text-lg font-extrabold text-[var(--nl-text-main)]"
        >
          {copy.modalTitle}
        </h3>
        <p className="text-xs text-[var(--nl-text-muted)]">{copy.modalSub}</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {courseOptions.length > 0 ? (
            <label className="block text-xs font-bold text-[var(--nl-text-main)]">
              <span className="mb-1 block">Course</span>
              <select
                value={courseId || defaultCourseId || courseOptions[0]?.id}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                required
              >
                {courseOptions.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <label className="block text-xs font-bold text-[var(--nl-text-main)]">
            <span className="mb-1 block">{copy.questionField}</span>
            <textarea
              rows={4}
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={copy.questionPlaceholder}
              className="w-full rounded-xl border border-slate-200 p-3 text-xs"
            />
          </label>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700"
            >
              {copy.cancelBtn}
            </button>
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--nl-primary)] py-2.5 text-xs font-bold text-white"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{copy.submitBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
