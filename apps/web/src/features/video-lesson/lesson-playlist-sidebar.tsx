import { useMemo, useState } from "react";
import { Clock, Search } from "lucide-react";
import { ProgressBar } from "@/features/portal-shell/progress-bar";
import type { CourseLessonCopy } from "./course-lesson-copy";
import type { LessonFileItem } from "./course-lesson-model";
import {
  playlistPercentLabel,
  playlistProgress,
  playlistRemainingLabel,
} from "./playlist-copy";
import { PlaylistNotesTab } from "./playlist-notes-tab";
import { PlaylistQuizzesTab } from "./playlist-quizzes-tab";
import { PlaylistSectionAccordion } from "./playlist-section-accordion";
import type { VideoLessonStrings } from "./strings";
import type { PlaylistSection } from "./types";

interface LessonPlaylistSidebarProps {
  t: VideoLessonStrings;
  activeLessonId: string;
  onSelectLesson: (id: string, isLocked?: boolean) => void;
  onToast?: (msg: string) => void;
  playlist?: PlaylistSection[];
  files?: LessonFileItem[];
  quizzes?: { id: string; title: string; meta: string }[];
  totalWatchedSec?: number;
  teacherPreview?: boolean;
  lessonCopy?: CourseLessonCopy;
}

function formatStudyMinutes(sec: number): string {
  if (sec < 60) return `${sec}s studied`;
  const mins = Math.round(sec / 60);
  if (mins < 60) return `${mins}m studied`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}h ${rem}m studied` : `${hrs}h studied`;
}

export function LessonPlaylistSidebar({
  t,
  activeLessonId,
  onSelectLesson,
  onToast,
  playlist = [],
  files,
  quizzes,
  totalWatchedSec = 0,
  teacherPreview = false,
  lessonCopy,
}: LessonPlaylistSidebarProps) {
  const [playlistTab, setPlaylistTab] = useState<
    "lessons" | "quizzes" | "notes"
  >("lessons");
  const [filterQuery, setFilterQuery] = useState("");
  const [closedSectionIds, setClosedSectionIds] = useState<string[]>([]);
  const [prevActiveLessonId, setPrevActiveLessonId] = useState(activeLessonId);

  if (activeLessonId !== prevActiveLessonId) {
    setPrevActiveLessonId(activeLessonId);
    const parent = playlist.find((section) =>
      section.lessons.some((lesson) => lesson.id === activeLessonId),
    );
    if (parent && closedSectionIds.includes(parent.id)) {
      setClosedSectionIds(closedSectionIds.filter((id) => id !== parent.id));
    }
  }

  const toggleSection = (id: string) => {
    setClosedSectionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const progress = playlistProgress(playlist);
  const q = filterQuery.trim().toLowerCase();
  const filteredPlaylist = useMemo(() => {
    if (!q) return playlist;
    return playlist
      .map((section) => ({
        ...section,
        lessons: section.lessons.filter((lesson) =>
          lesson.titleKey.toLowerCase().includes(q),
        ),
      }))
      .filter((section) => section.lessons.length > 0);
  }, [playlist, q]);

  const allOpen =
    playlist.length > 0 &&
    playlist.every((section) => !closedSectionIds.includes(section.id));

  const tabs = [
    {
      id: "lessons" as const,
      label: `${lessonCopy?.lessonsTab ?? t.playlistTabLessons} (${progress.total})`,
    },
    {
      id: "quizzes" as const,
      label: `Quizzes (${quizzes?.length ?? 0})`,
    },
    {
      id: "notes" as const,
      label: `Files (${files?.length ?? 0})`,
    },
  ];

  const stickyCls = teacherPreview
    ? "lg:sticky lg:top-[5.25rem] lg:h-[calc(100dvh-6.25rem)]"
    : "lg:sticky lg:top-[4.5rem] lg:h-[calc(100dvh-5.5rem)]";

  return (
    <aside
      aria-label="Course playlist"
      data-testid="lesson-playlist-sidebar"
      className={`flex min-h-[28rem] flex-col overflow-hidden rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] shadow-xs ${stickyCls}`}
    >
      <div className="shrink-0 space-y-3 border-b border-[var(--nl-border)] bg-[var(--nl-cream)]/45 p-4 pb-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base font-extrabold leading-snug text-[var(--nl-text-main)]">
              {t.playlistTitle}
            </h2>
            <p className="text-xs font-medium tabular-nums text-[var(--nl-text-secondary)]">
              {playlistRemainingLabel(progress.completed, progress.total)}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--nl-olive)] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[var(--nl-primary)]">
            {playlistPercentLabel(progress.percent)}
          </span>
        </div>

        <ProgressBar
          value={progress.percent}
          label="Course progress"
          trackClassName="bg-[var(--nl-olive)]"
          heightClassName="h-2"
        />

        <div className="flex gap-1 pt-1 text-xs font-bold text-[var(--nl-text-secondary)]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPlaylistTab(tab.id)}
              className={`min-h-[42px] flex-1 border-b-2 px-1 transition ${
                playlistTab === tab.id
                  ? "border-[var(--nl-primary)] text-[var(--nl-primary)]"
                  : "border-transparent hover:text-[var(--nl-text-main)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {playlistTab === "lessons" && progress.total >= 5 ? (
        <div className="flex shrink-0 items-center gap-2 border-b border-[var(--nl-border)]/70 bg-[var(--nl-surface)] px-3 py-2">
          <label className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nl-text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter lessons…"
              aria-label="Filter lessons"
              className="h-9 w-full rounded-lg border border-[var(--nl-border)] bg-[var(--nl-cream)]/40 pl-8 pr-2.5 text-xs font-medium text-[var(--nl-text-main)] focus:bg-[var(--nl-surface)]"
            />
          </label>
          {playlist.length > 1 ? (
            <button
              type="button"
              onClick={() =>
                setClosedSectionIds(allOpen ? playlist.map((s) => s.id) : [])
              }
              className="h-9 shrink-0 rounded-lg border border-[var(--nl-border)] px-2.5 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-cream)]"
            >
              {allOpen ? "Collapse" : "Expand"}
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        data-testid="lesson-playlist-scroll"
        className="sn-scroll-pane min-h-0 flex-1 overflow-y-auto px-3 py-3"
      >
        {playlistTab === "lessons" ? (
          <div className="space-y-2.5">
            {filteredPlaylist.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-[var(--nl-text-secondary)]">
                {q
                  ? "No lessons match your search."
                  : (lessonCopy?.emptyPlaylist ?? "No lessons yet.")}
              </p>
            ) : (
              filteredPlaylist.map((section) => (
                <PlaylistSectionAccordion
                  key={section.id}
                  section={section}
                  isOpen={Boolean(q) || !closedSectionIds.includes(section.id)}
                  onToggle={() => toggleSection(section.id)}
                  activeLessonId={activeLessonId}
                  onSelectLesson={onSelectLesson}
                  t={t}
                />
              ))
            )}
          </div>
        ) : null}

        {playlistTab === "notes" ? (
          <PlaylistNotesTab
            onToast={onToast}
            items={files}
            emptyLabel={
              lessonCopy?.emptyFiles ??
              "No downloadable handouts in this course yet."
            }
          />
        ) : null}

        {playlistTab === "quizzes" ? (
          <PlaylistQuizzesTab
            onSelectLesson={onSelectLesson}
            onToast={onToast}
            items={quizzes}
            emptyLabel="No checkpoint quizzes in this course yet."
          />
        ) : null}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--nl-border)] bg-[var(--nl-cream)]/40 px-4 py-2.5 text-xs font-semibold text-[var(--nl-text-secondary)]">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <Clock
            className="h-3.5 w-3.5 text-[var(--nl-primary)]"
            aria-hidden="true"
          />
          {totalWatchedSec > 0
            ? formatStudyMinutes(totalWatchedSec)
            : "Progress traced automatically"}
        </span>
        <span className="tabular-nums text-[var(--nl-primary)]">
          {progress.completed}/{progress.total}
        </span>
      </div>
    </aside>
  );
}
