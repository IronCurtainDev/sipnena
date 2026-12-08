import { useState, type FormEvent } from "react";
import type { CourseLiveSession } from "@repo/contracts";
import type { TeacherScheduleCopy } from "./schedule-strings";

export type SessionFormValue = {
  id?: string;
  title: string;
  startsAt: string;
  meetingUrl?: string | null;
  notes?: string | null;
  courseId?: string | null;
};

function isoToLocalInput(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

interface ScheduleSessionFormProps {
  copy: TeacherScheduleCopy;
  initial: CourseLiveSession | null;
  onSave: (value: SessionFormValue) => void;
  onCancel: () => void;
}

export function ScheduleSessionForm({
  copy,
  initial,
  onSave,
  onCancel,
}: ScheduleSessionFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [startsAtLocal, setStartsAtLocal] = useState(
    initial?.startsAt
      ? isoToLocalInput(initial.startsAt)
      : isoToLocalInput(new Date().toISOString()),
  );
  const [meetingUrl, setMeetingUrl] = useState(initial?.meetingUrl ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !startsAtLocal.trim()) return;
    const startsAt = new Date(startsAtLocal).toISOString();
    onSave({
      id: initial?.id,
      title: title.trim(),
      startsAt,
      meetingUrl: meetingUrl.trim() || null,
      notes: notes.trim() || null,
      courseId: initial?.courseId ?? null,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
      data-testid="teacher-live-session-form"
    >
      <label className="block space-y-1.5 text-sm font-bold text-[var(--nl-text-main)]">
        <span>{copy.topicField}</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] px-3 text-base"
        />
      </label>

      <label className="block space-y-1.5 text-sm font-bold text-[var(--nl-text-main)]">
        <span>Date and time</span>
        <input
          type="datetime-local"
          value={startsAtLocal}
          onChange={(e) => setStartsAtLocal(e.target.value)}
          required
          className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] px-3 text-base"
        />
      </label>

      <label className="block space-y-1.5 text-sm font-bold text-[var(--nl-text-main)]">
        <span>{copy.meetingUrlField}</span>
        <input
          value={meetingUrl}
          onChange={(e) => setMeetingUrl(e.target.value)}
          placeholder="https://"
          className="min-h-12 w-full rounded-xl border border-[var(--nl-border)] px-3 text-base"
        />
      </label>

      <label className="block space-y-1.5 text-sm font-bold text-[var(--nl-text-main)]">
        <span>Notes</span>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-xl border border-[var(--nl-border)] px-3 py-2 text-base"
        />
      </label>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="submit"
          className="min-h-12 flex-1 rounded-xl bg-[var(--nl-primary)] text-sm font-bold text-white"
        >
          {copy.saveSessionBtn}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-12 rounded-xl border border-[var(--nl-border)] px-4 text-sm font-bold"
        >
          {copy.cancelBtn}
        </button>
      </div>
    </form>
  );
}
