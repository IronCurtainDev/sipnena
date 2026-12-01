export interface QuizRouteSearch {
  courseId?: string;
  lessonId?: string;
  quizId?: string;
}

export function parseQuizSearch(
  search: Record<string, unknown>,
): QuizRouteSearch {
  return {
    courseId:
      typeof search.courseId === "string" && search.courseId
        ? search.courseId
        : undefined,
    lessonId:
      typeof search.lessonId === "string" && search.lessonId
        ? search.lessonId
        : undefined,
    quizId:
      typeof search.quizId === "string" && search.quizId
        ? search.quizId
        : undefined,
  };
}
