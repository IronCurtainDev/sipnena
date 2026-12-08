import { useEffect, useRef } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Lock,
  Play,
  Radio,
} from "lucide-react";
import { lessonTitle, playlistKindLabel } from "./playlist-copy";
import type { VideoLessonStrings } from "./strings";
import type { LessonPlaylistItem, PlaylistSection } from "./types";

interface PlaylistSectionAccordionProps {
  section: PlaylistSection;
  isOpen: boolean;
  onToggle: () => void;
  activeLessonId: string;
  onSelectLesson: (id: string, isLocked?: boolean) => void;
  t: VideoLessonStrings;
}

function formatShortWatched(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  return `${m}m`;
}

function LessonKindIcon({
  lesson,
  isActive,
}: {
  lesson: LessonPlaylistItem;
  isActive: boolean;
}) {
  if (lesson.isLocked) return <Lock className="h-4 w-4" aria-hidden="true" />;
  if (lesson.isCompleted)
    return <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />;
  if (lesson.iconType === "quiz")
    return <ClipboardCheck className="h-4 w-4" aria-hidden="true" />;
  if (lesson.iconType === "assignment")
    return <FileText className="h-4 w-4" aria-hidden="true" />;
  if (lesson.iconType === "reading" || lesson.iconType === "pdf")
    return <BookOpen className="h-4 w-4" aria-hidden="true" />;
  if (lesson.iconType === "lab")
    return <FlaskConical className="h-4 w-4" aria-hidden="true" />;
  if (lesson.iconType === "live")
    return <Radio className="h-4 w-4" aria-hidden="true" />;
  if (isActive)
    return <Play className="h-4 w-4 fill-current" aria-hidden="true" />;
  return (
    <span className="text-xs font-extrabold tabular-nums">{lesson.number}</span>
  );
}

export function PlaylistSectionAccordion({
  section,
  isOpen,
  onToggle,
  activeLessonId,
  onSelectLesson,
  t,
}: PlaylistSectionAccordionProps) {
  const activeItemRef = useRef<HTMLButtonElement | null>(null);
  const title =
    t[section.titleKey as keyof VideoLessonStrings] || section.titleKey;
  const completedCount = section.lessons.filter((l) => l.isCompleted).length;
  const totalCount = section.lessons.length;
  const hasActive = section.lessons.some((l) => l.id === activeLessonId);

  useEffect(() => {
    if (!isOpen || !hasActive) return;
    activeItemRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [activeLessonId, hasActive, isOpen]);

  return (
    <div className="rounded-xl border border-[var(--nl-border)] bg-[var(--nl-surface)]/70">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex min-h-[48px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition hover:bg-[var(--nl-cream)]/70"
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold leading-snug text-[var(--nl-text-main)]">
            {title}
          </p>
          <p className="mt-0.5 text-xs font-medium tabular-nums text-[var(--nl-text-muted)]">
            {completedCount}/{totalCount} completed
          </p>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--nl-text-muted)] transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <ul className="space-y-1 border-t border-[var(--nl-border)]/70 p-1.5">
          {section.lessons.map((lesson) => {
            const isActive = lesson.id === activeLessonId;
            const localizedTitle = lessonTitle(
              "en",
              lesson.id,
              lesson.titleKey,
            );
            const iconBoxCls = lesson.isCompleted
              ? "bg-emerald-600 text-white"
              : isActive
                ? "bg-[var(--nl-primary)] text-[var(--nl-cream)]"
                : lesson.isInProgress
                  ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300"
                  : "bg-[var(--nl-cream)] text-[var(--nl-primary)]";

            return (
              <li key={lesson.id}>
                <button
                  ref={isActive ? activeItemRef : undefined}
                  type="button"
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => onSelectLesson(lesson.id, lesson.isLocked)}
                  className={`flex min-h-[54px] w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left transition ${
                    isActive
                      ? "bg-[var(--nl-olive)] ring-1 ring-[var(--nl-primary)]/25"
                      : "hover:bg-[var(--nl-cream)]"
                  } ${lesson.isLocked ? "opacity-60" : ""}`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconBoxCls}`}
                  >
                    <LessonKindIcon lesson={lesson} isActive={isActive} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-sm font-bold leading-snug ${
                        isActive || lesson.isCompleted
                          ? "text-[var(--nl-primary)]"
                          : "text-[var(--nl-text-main)]"
                      }`}
                    >
                      {localizedTitle}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[var(--nl-text-muted)]">
                      <span>{playlistKindLabel(lesson.iconType)}</span>
                      <span>·</span>
                      <span className="tabular-nums">{lesson.duration}</span>
                      {!lesson.isCompleted &&
                      lesson.iconType === "video" &&
                      (lesson.watchedPercent ?? 0) > 0 ? (
                        <span className="rounded-md bg-white/80 px-1.5 py-0.5 font-semibold tabular-nums text-[var(--nl-primary)]">
                          {lesson.watchedPercent}% watched
                        </span>
                      ) : lesson.watchedSec && lesson.watchedSec >= 10 ? (
                        <span className="rounded-md bg-white/80 px-1.5 py-0.5 font-semibold tabular-nums text-[var(--nl-primary)]">
                          {formatShortWatched(lesson.watchedSec)} watched
                        </span>
                      ) : null}
                      {lesson.quizScoreLabel ? (
                        <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 font-bold tabular-nums text-emerald-900">
                          Quiz {lesson.quizScoreLabel}
                        </span>
                      ) : null}
                      {lesson.submissionLabel ? (
                        <span className="rounded-md bg-sky-100 px-1.5 py-0.5 font-bold text-sky-900">
                          {lesson.submissionLabel}
                        </span>
                      ) : null}
                      {lesson.status && lesson.status !== "published" ? (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-900">
                          {lesson.status}
                        </span>
                      ) : null}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
