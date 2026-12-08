import type { LessonPlaylistItem, PlaylistSection } from "./types";

/** Playlist lesson titles keyed by lesson id. */
export const PLAYLIST_LESSON_TITLES: Record<string, string> = {
  les1: "Introduction to light & rays",
  les2: "Laws of reflection on plane mirrors",
  "quiz-sec1": "Section 1 quiz (10 questions)",
  les3: "Spherical mirrors & ray construction",
  les5: "Concave mirrors formula & calculation",
  les6: "Convex mirrors & real-world uses",
  les7: "Virtual lab: ray box experiment",
  "quiz-sec2": "Section 2 quiz (10 questions)",
  les8: "Refraction through a glass slab",
  les9: "Total internal reflection & fibres",
  les10: "Thin lenses: convex & concave",
  les11: "Human eye & vision defects",
  "quiz-sec3": "Section 3 final check",
};

export const PLAYLIST_STATUS = {
  done: "Completed",
  notDone: "Not completed",
  locked: "Locked",
  quiz: "Quiz",
  nowPlaying: "Now playing",
  show: "Show",
  hide: "Hide",
};

const KIND_LABELS: Record<LessonPlaylistItem["iconType"], string> = {
  video: "Video",
  quiz: "Quiz",
  lab: "Lab",
  assignment: "Assignment",
  reading: "Reading",
  pdf: "PDF",
  live: "Live",
};

export function playlistKindLabel(
  iconType: LessonPlaylistItem["iconType"],
): string {
  return KIND_LABELS[iconType] ?? "Lesson";
}

export function playlistProgress(playlist: PlaylistSection[]): {
  completed: number;
  total: number;
  percent: number;
} {
  const lessons = playlist.flatMap((section) => section.lessons);
  const total = lessons.length;
  const completed = lessons.filter((lesson) => lesson.isCompleted).length;
  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

export function playlistRemainingLabel(
  completed: number,
  total: number,
): string {
  return `${completed} of ${total} lessons completed`;
}

export function playlistPercentLabel(percent: number): string {
  return `${percent}% complete`;
}

export function playlistItemStatusLabel(options: {
  lesson: LessonPlaylistItem;
  isActive: boolean;
}): string {
  const { lesson, isActive } = options;
  const kind = playlistKindLabel(lesson.iconType);
  if (lesson.isLocked) return `${kind} · ${PLAYLIST_STATUS.locked}`;
  if (lesson.isCompleted) return `${kind} · ${PLAYLIST_STATUS.done}`;
  if (isActive) return `${kind} · ${PLAYLIST_STATUS.nowPlaying}`;
  return `${kind} · ${PLAYLIST_STATUS.notDone}`;
}

export function lessonTitle(
  _lang: string,
  lessonId: string,
  fallback: string,
): string {
  return PLAYLIST_LESSON_TITLES[lessonId] ?? fallback;
}

/** "Lesson 4 of 12" */
export function lessonCounter(
  _lang: string,
  lessonNumber: number,
  total = 12,
): string {
  return `Lesson ${lessonNumber} of ${total}`;
}

/** Pass through mock duration labels like "22 mins". */
export function formatDuration(_lang: string, raw: string): string {
  return raw;
}
