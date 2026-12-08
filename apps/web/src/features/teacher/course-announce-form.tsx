import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Megaphone } from "lucide-react";
import { createCourseAnnouncement } from "./api-courses-learning";

export function CourseAnnounceForm({
  courseId,
  onToast,
}: {
  courseId: string;
  onToast: (msg: string) => void;
}) {
  const [message, setMessage] = useState("");

  const postMutation = useMutation({
    mutationFn: (text: string) =>
      createCourseAnnouncement({ courseId, message: text }),
    onSuccess: () => {
      setMessage("");
      onToast("Announcement posted for enrolled students");
    },
    onError: () => onToast("Could not post announcement."),
  });

  return (
    <section className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] p-4">
      <h2 className="flex items-center gap-2 text-sm font-extrabold text-[var(--nl-primary)]">
        <Megaphone className="h-4 w-4" />
        Announce to enrolled students
      </h2>
      <p className="mt-1 text-xs text-[var(--nl-text-secondary)]">
        Posts appear on the student home feed and notifications.
      </p>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
        placeholder="e.g. Live revision class tomorrow at 5 PM"
        className="mt-3 w-full rounded-xl border border-[var(--nl-border)] bg-white px-3 py-2 text-sm text-[var(--nl-text-main)]"
        data-testid="course-announce-input"
      />
      <button
        type="button"
        data-testid="course-announce-submit"
        disabled={!message.trim() || postMutation.isPending}
        onClick={() => postMutation.mutate(message.trim())}
        className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-[var(--nl-primary)] px-4 text-xs font-bold text-white disabled:opacity-50"
      >
        Post announcement
      </button>
    </section>
  );
}
