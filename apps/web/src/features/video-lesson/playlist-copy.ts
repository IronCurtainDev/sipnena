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
  done: "Done",
  locked: "Locked",
  quiz: "Quiz",
  nowPlaying: "Now playing",
  show: "Show",
  hide: "Hide",
};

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
