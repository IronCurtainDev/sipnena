import { useEffect, useMemo, useState } from "react";
import { Calendar, Radio, Video } from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import {
  useStudentCoursesByIds,
  useStudentLiveSessions,
} from "@/features/student/use-student-courses";
import { LiveHero } from "./live-hero";
import { liveSessionsToTimetable } from "./live-sessions-from-api";
import { LivePlayerModal } from "./live-player-modal";
import { PAST_RECORDINGS, type TimetableSession } from "./mock-data";
import { RecordingCards, TimetableSessionCards } from "./session-cards";
import { LIVE_SCHEDULE_COPY } from "./strings";

export function LiveAndScheduleScreen({
  defaultTab = "live",
}: {
  defaultTab?: "live" | "timetable" | "recordings";
}) {
  const { toast, showToast } = useToastMessage();
  const copy = LIVE_SCHEDULE_COPY;
  const sessionsQuery = useStudentLiveSessions();
  const courseIds = useMemo(
    () => [
      ...new Set(
        (sessionsQuery.data?.data ?? [])
          .map((s) => s.courseId)
          .filter((id): id is string => Boolean(id)),
      ),
    ],
    [sessionsQuery.data?.data],
  );
  const courseQueries = useStudentCoursesByIds(courseIds);
  const coursesById = useMemo(() => {
    const map = new Map<
      string,
      NonNullable<(typeof courseQueries)[0]["data"]>
    >();
    courseQueries.forEach((query, idx) => {
      const course = query.data;
      const id = courseIds[idx];
      if (course && id) map.set(id, course);
    });
    return map;
  }, [courseIds, courseQueries]);

  const [tab, setTab] = useState<"live" | "timetable" | "recordings">(
    defaultTab,
  );
  const [now, setNow] = useState(() => new Date());
  const [activeLiveSession, setActiveLiveSession] =
    useState<TimetableSession | null>(null);
  const [reminders, setReminders] = useState<string[]>([]);

  const timetable = useMemo(
    () =>
      liveSessionsToTimetable(sessionsQuery.data?.data ?? [], coursesById, now),
    [coursesById, now, sessionsQuery.data?.data],
  );

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const liveSession =
    timetable.find((s) => s.isLiveNow) ??
    timetable.find((s) => {
      const session = sessionsQuery.data?.data.find((row) => row.id === s.id);
      return session ? new Date(session.startsAt) > now : false;
    }) ??
    timetable[0];

  const countdownTarget = useMemo(() => {
    const row = sessionsQuery.data?.data.find((s) => s.id === liveSession?.id);
    return row ? new Date(row.startsAt) : null;
  }, [liveSession?.id, sessionsQuery.data?.data]);

  const countdownSec = countdownTarget
    ? Math.max(
        0,
        Math.floor((countdownTarget.getTime() - now.getTime()) / 1000),
      )
    : 0;
  const mins = Math.floor(countdownSec / 60);
  const secs = countdownSec % 60;

  return (
    <NenaLokaPortalShell
      title={tab === "timetable" ? copy.timetablePageTitle : copy.livePageTitle}
      roleOverride="student"
      toastMessage={toast}
    >
      {sessionsQuery.isLoading ? (
        <section className="rounded-3xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center text-sm text-[var(--nl-text-secondary)]">
          Loading live sessions…
        </section>
      ) : liveSession ? (
        <LiveHero
          copy={copy}
          liveSession={liveSession}
          mins={mins}
          secs={secs}
          onJoin={() => setActiveLiveSession(liveSession)}
          onChannel={(kind) => {
            if (kind === "meeting" && liveSession.meetingUrl) {
              window.open(liveSession.meetingUrl, "_blank", "noopener");
            } else {
              showToast(
                kind === "youtube" ? copy.youtubeToast : copy.zoomToast,
              );
            }
          }}
        />
      ) : (
        <section className="rounded-3xl border border-dashed border-[var(--nl-border)] bg-[var(--nl-surface)] p-6 text-center">
          <p className="text-base font-extrabold text-[var(--nl-text-main)]">
            {copy.emptySessionsTitle}
          </p>
          <p className="mt-1 text-sm text-[var(--nl-text-secondary)]">
            {copy.emptySessionsHint}
          </p>
        </section>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            { id: "live", label: copy.tabLive, icon: Radio },
            { id: "timetable", label: copy.tabTimetable, icon: Calendar },
            { id: "recordings", label: copy.tabRecordings, icon: Video },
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
                  ? "bg-[var(--nl-primary)] text-white"
                  : "border border-[var(--nl-border)] bg-white text-[var(--nl-text-secondary)] hover:bg-[var(--nl-olive)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "recordings" ? (
        <RecordingCards copy={copy} recordings={PAST_RECORDINGS} />
      ) : (
        <TimetableSessionCards
          copy={copy}
          timetable={timetable}
          reminders={reminders}
          onToggleReminder={(id, dayLabel, time) => {
            const reminded = reminders.includes(id);
            setReminders((prev) =>
              reminded ? prev.filter((x) => x !== id) : [...prev, id],
            );
            showToast(
              reminded
                ? copy.reminderRemovedToast
                : `${copy.reminderSetPrefix} ${dayLabel} ${time}`,
            );
          }}
          onOpenSession={setActiveLiveSession}
        />
      )}

      <LivePlayerModal
        session={activeLiveSession}
        onClose={() => setActiveLiveSession(null)}
      />
    </NenaLokaPortalShell>
  );
}
