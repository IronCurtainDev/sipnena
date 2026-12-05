export interface CourseLessonCopy {
  emptyOverview: string;
  emptyNotes: string;
  emptyFiles: string;
  emptyPlaylist: string;
  labKicker: string;
  scoreLabel: string;
  lessonsTab: string;
}

export const COURSE_LESSON_COPY: CourseLessonCopy = {
  emptyOverview: "No overview for this lesson yet.",
  emptyNotes: "No revision notes for this lesson yet.",
  emptyFiles: "No files for this lesson yet.",
  emptyPlaylist: "This course has no lessons yet.",
  labKicker: "Lab activity",
  scoreLabel: "Correct",
  lessonsTab: "Lessons",
};
