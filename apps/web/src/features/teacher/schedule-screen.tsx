import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus, Radio } from "lucide-react";
import type { CourseLiveSession } from "@repo/contracts";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import {
  createCourseLiveSession,
  deleteCourseLiveSession,
  listCourseLiveSessions,
  updateCourseLiveSession,
} from "./api-courses-learning";
import { TEACHER_EXTRA_COPY } from "./schedule-strings";
import { ScheduleSessionCard } from "./schedule-session-card";
import { ScheduleSessionDialog } from "./schedule-session-dialog";
import type { SessionFormValue } from "./schedule-session-form";
import { teacherKeys } from "./teacher-query-keys";
import { useTeacherMe } from "./use-teacher-me";

function sortSessions(sessions: CourseLiveSession[]) {
  return [...sessions].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export function TeacherScheduleScreen() {
  const { toast, showToast } = useToastMessage();
  const copy = TEACHER_EXTRA_COPY;
  const me = useTeacherMe();
  const active = Boolean(me.data?.status === "active");
  const [editingId, setEditingId] = useState<string | null>(null);

  const sessionsQuery = useQuery({
    queryKey: teacherKeys.liveSessions(),
    queryFn: () => listCourseLiveSessions(null, { limit: 50 }),
    enabled: active,
  });

  const sessions = useMemo(
    () => sortSessions(sessionsQuery.data?.data ?? []),
    [sessionsQuery.data?.data],
  );

  const editingSession =
    editingId && editingId !== "new"
      ? (sessions.find((item) => item.id === editingId) ?? null)
      : null;
  const dialogOpen = editingId !== null;

  const saveMutation = useMutation({
    mutationFn: async (value: SessionFormValue) => {
      if (value.id) {
        return updateCourseLiveSession(value.id, {
          title: value.title,
          startsAt: value.startsAt,
          meetingUrl: value.meetingUrl ?? null,
          notes: value.notes ?? null,
          courseId: value.courseId ?? null,
        });
      }
      return createCourseLiveSession({
        title: value.title,
        startsAt: value.startsAt,
        meetingUrl: value.meetingUrl ?? null,
        notes: value.notes ?? null,
        courseId: value.courseId ?? null,
      });
    },
    onSuccess: async () => {
      await sessionsQuery.refetch();
      setEditingId(null);
      showToast(copy.sessionSavedToast);
    },
    onError: () => showToast("Could not save session."),
  });

  const deleteMutation = useMutation({
    mutationFn: (sessionId: string) => deleteCourseLiveSession(sessionId),
    onSuccess: async () => {
      await sessionsQuery.refetch();
      showToast(copy.sessionDeletedToast);
    },
  });

  const openMeeting = (session: CourseLiveSession) => {
    if (!session.meetingUrl) {
      showToast(copy.meetingUrlMissing);
      return;
    }
    window.open(session.meetingUrl, "_blank", "noopener,noreferrer");
    showToast(copy.meetingOpenedToast);
  };

  const deleteSession = (session: CourseLiveSession) => {
    if (!window.confirm(copy.deleteConfirm)) return;
    void deleteMutation.mutateAsync(session.id);
    if (editingId === session.id) setEditingId(null);
  };

  return (
    <NenaLokaPortalShell
      title={copy.schedulePageTitle}
      roleOverride="teacher"
      toastMessage={toast}
    >
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-[var(--nl-primary)]">
            {copy.scheduleHeading}
          </h2>
          <p className="mt-1 text-base text-[var(--nl-text-secondary)]">
            {copy.scheduleSub}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditingId("new")}
          data-testid="teacher-new-live-session"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[var(--nl-primary)] px-6 text-base font-bold text-white hover:bg-[var(--nl-primary-hover)]"
        >
          <Plus className="h-5 w-5" />
          <span>{copy.newSessionBtn}</span>
        </button>
      </section>

      <section data-testid="teacher-live-sessions" className="mt-6">
        {sessions.length === 0 ? (
          <div className="rounded-[2rem] border-2 border-dashed border-[var(--nl-border)] bg-[var(--nl-olive)]/20 p-10 text-center">
            <Radio className="mx-auto h-10 w-10 text-[var(--nl-primary)] opacity-40" />
            <h3 className="mt-4 text-xl font-extrabold text-[var(--nl-primary)]">
              {copy.emptyHeading}
            </h3>
            <p className="mt-2 text-base text-[var(--nl-text-secondary)]">
              {copy.emptyBody}
            </p>
            <button
              type="button"
              onClick={() => setEditingId("new")}
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[var(--nl-primary)] px-6 text-base font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>{copy.newSessionBtn}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => (
              <ScheduleSessionCard
                key={session.id}
                copy={copy}
                session={session}
                onEdit={(item) => setEditingId(item.id)}
                onDelete={deleteSession}
                onStart={openMeeting}
              />
            ))}
          </div>
        )}
      </section>

      {dialogOpen ? (
        <ScheduleSessionDialog
          key={editingId}
          copy={copy}
          initial={editingSession}
          onSave={(value) => void saveMutation.mutateAsync(value)}
          onClose={() => setEditingId(null)}
        />
      ) : null}
    </NenaLokaPortalShell>
  );
}
