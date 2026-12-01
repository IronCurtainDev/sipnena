import { useEffect, useMemo, useState } from "react";
import { Calendar, Radio, Video } from "lucide-react";
import { useCoursesStore } from "@/data/courses";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";
import { useSipNenaLanguage } from "@/features/portal-shell/use-sipnena-lang";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { usePrototypeState } from "@/lib/prototype-state";
import { LiveHero } from "./live-hero";
import { LivePlayerModal } from "./live-player-modal";
import { PAST_RECORDINGS, type TimetableSession } from "./mock-data";
import { RecordingCards, TimetableSessionCards } from "./session-cards";
import { teacherSessionsToTimetable } from "./sessions-from-store";
import { LIVE_SCHEDULE_COPY } from "./strings";

export function LiveAndScheduleScreen({
  defaultTab = "live",
}: {
  defaultTab?: "live" | "timetable" | "recordings";
}) {
  const [lang, setLang] = useSipNenaLanguage();
  const { toast, showToast } = useToastMessage();
  const copy = LIVE_SCHEDULE_COPY[lang];
  const { state } = usePrototypeState();
  const { store } = useCoursesStore();

  const timetable = useMemo(
    () => teacherSessionsToTimetable(state.teacherLiveSessions, store),
    [state.teacherLiveSessions, store],
  );

  const [tab, setTab] = useState<"live" | "timetable" | "recordings">(
    defaultTab,
  );
  const [countdownSec, setCountdownSec] = useState(14 * 60 + 38);
  const [activeLiveSession, setActiveLiveSession] =
    useState<TimetableSession | null>(null);
  const [reminders, setReminders] = useState<string[]>([]);

  useEffect(() => {
    const id = setInterval(() => {
      setCountdownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const liveSession = timetable.find((s) => s.isLiveNow) ?? timetable[0];
  const mins = Math.floor(countdownSec / 60);
  const secs = countdownSec % 60;

  return (
    <SipNenaPortalShell
      lang={lang}
      onLanguageChange={setLang}
      title={tab === "timetable" ? copy.timetablePageTitle : copy.livePageTitle}
      roleOverride={defaultTab === "live" ? "student" : undefined}
      toastMessage={toast}
    >
      {liveSession ? (
        <LiveHero
          lang={lang}
          copy={copy}
          liveSession={liveSession}
          mins={mins}
          secs={secs}
          onJoin={() => setActiveLiveSession(liveSession)}
          onChannel={(kind) => {
            if (kind === "meeting" && liveSession.meetingUrl) {
              window.open(liveSession.meetingUrl, "_blank", "noopener");
            } else {
              showToast(kind === "youtube" ? copy.youtubeToast : copy.zoomToast);
            }
          }}
        />
      ) : (
        <section className="rounded-3xl border border-dashed border-[var(--sn-border)] bg-[var(--sn-surface)] p-6 text-center">
          <p className="text-base font-extrabold text-[var(--sn-text-main)]">
            {copy.emptySessionsTitle}
          </p>
          <p className="mt-1 text-sm text-[var(--sn-text-secondary)]">
            {copy.emptySessionsHint}
          </p>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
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
                  ? "bg-[var(--sn-primary)] text-white"
                  : "border border-[var(--sn-border)] bg-white text-[var(--sn-text-secondary)] hover:bg-[var(--sn-olive)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "recordings" ? (
        <RecordingCards lang={lang} copy={copy} recordings={PAST_RECORDINGS} />
      ) : (
        <TimetableSessionCards
          lang={lang}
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
        lang={lang}
        session={activeLiveSession}
        onClose={() => setActiveLiveSession(null)}
      />
    </SipNenaPortalShell>
  );
}
