import { useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, Send, ThumbsUp } from "lucide-react";
import {
  useCreateDoubtMutation,
  useStudentDoubts,
  useUpvoteDoubtMutation,
} from "@/features/student/use-student-courses";

interface LessonDiscussionTabProps {
  courseId?: string;
  lessonTitle?: string;
  teacherPreview?: boolean;
  onToast: (msg: string) => void;
}

export function LessonDiscussionTab({
  courseId,
  lessonTitle,
  teacherPreview = false,
  onToast,
}: LessonDiscussionTabProps) {
  const canUseApi = Boolean(courseId) && !teacherPreview;
  const doubtsQuery = useStudentDoubts(courseId, { enabled: canUseApi });
  const createDoubt = useCreateDoubtMutation();
  const upvoteDoubt = useUpvoteDoubtMutation();
  const [questionInput, setQuestionInput] = useState("");

  const posts = doubtsQuery.data?.data ?? [];

  const handlePostQuestion = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = questionInput.trim();
    if (!trimmed) return;
    if (!canUseApi || !courseId) {
      onToast("Sign in as an enrolled student to ask your teacher.");
      return;
    }
    const body = lessonTitle ? `[${lessonTitle}] ${trimmed}` : trimmed;
    try {
      await createDoubt.mutateAsync({ courseId, body });
      setQuestionInput("");
      onToast("Question sent to your teacher.");
    } catch (err) {
      onToast(
        err instanceof Error
          ? err.message
          : "Enroll in this course to post questions.",
      );
    }
  };

  return (
    <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--nl-text-main)] sm:text-base">
          <MessageCircle
            className="h-5 w-5 text-[var(--nl-primary)]"
            aria-hidden="true"
          />
          <span>Ask your teacher a question</span>
        </div>
        <p className="text-xs text-[var(--nl-text-secondary)]">
          Your question is saved to this course Q&amp;A, sent to your
          teacher&apos;s doubts desk, and recorded in your learning log.
        </p>

        <form
          onSubmit={(e) => void handlePostQuestion(e)}
          className="space-y-3"
        >
          <textarea
            rows={3}
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder={
              lessonTitle
                ? `Ask a question about "${lessonTitle}"…`
                : "Type your question about this lesson…"
            }
            className="w-full rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface-muted)]/35 p-3 text-sm text-[var(--nl-text-main)] focus:bg-[var(--nl-surface)]"
          />
          <button
            type="submit"
            disabled={!questionInput.trim() || createDoubt.isPending}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--nl-primary)] px-4 text-sm font-bold text-[var(--nl-cream)] transition hover:bg-[var(--nl-primary-hover)] disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {createDoubt.isPending ? "Posting…" : "Post question"}
          </button>
        </form>
      </section>

      {doubtsQuery.isPending && canUseApi ? (
        <p className="text-sm text-[var(--nl-text-secondary)]">
          Loading course questions…
        </p>
      ) : posts.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center text-sm text-[var(--nl-text-secondary)]">
          No questions posted yet. Ask anything you find confusing in this
          lesson.
        </p>
      ) : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li
              key={post.id}
              className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[var(--nl-text-main)]">
                    {post.authorName}
                  </p>
                  <p className="text-xs text-[var(--nl-text-muted)]">
                    {new Date(post.createdAt).toLocaleString("en-LK", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={upvoteDoubt.isPending}
                  onClick={() =>
                    void upvoteDoubt
                      .mutateAsync(post.id)
                      .then(() => onToast("Marked as helpful"))
                      .catch(() => undefined)
                  }
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--nl-border)] px-3 text-xs font-semibold text-[var(--nl-text-secondary)] hover:bg-[var(--nl-cream)]"
                >
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">{post.upvotes}</span>
                </button>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--nl-text-main)]">
                {post.body}
              </p>
              {post.replyBody ? (
                <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-sm">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Teacher reply</span>
                    {post.replyAt ? (
                      <span className="font-normal text-emerald-800/80">
                        ·{" "}
                        {new Date(post.replyAt).toLocaleDateString("en-LK", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-emerald-950">{post.replyBody}</p>
                </div>
              ) : (
                <p className="mt-2 text-xs font-semibold text-amber-800">
                  Waiting for teacher reply
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
