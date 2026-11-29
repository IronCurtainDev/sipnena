import type { AiyoQuizDetail, CreateAiyoQuizRequest } from "@repo/contracts";

export function syncQuizUrl(quizId?: string) {
  const url = new URL(window.location.href);
  if (quizId) url.searchParams.set("quiz", quizId);
  else url.searchParams.delete("quiz");
  window.history.replaceState(null, "", url.toString());
}

export function toDuplicateQuizRequest(
  detail: AiyoQuizDetail,
): CreateAiyoQuizRequest {
  return {
    title: `${detail.title} (Copy)`.slice(0, 200),
    grade: detail.grade,
    learnerGroup: detail.learnerGroup,
    subject: detail.subject,
    status: "draft",
    questions: detail.questions.map((q) =>
      q.kind === "word_cloud"
        ? {
            kind: "word_cloud",
            prompt: q.prompt,
            timeLimitSeconds: q.timeLimitSeconds,
            maxPoints: q.maxPoints,
            minPoints: q.minPoints,
            fasterAnswers: false,
          }
        : {
            kind: "mcq",
            prompt: q.prompt,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
            timeLimitSeconds: q.timeLimitSeconds,
            maxPoints: q.maxPoints,
            minPoints: q.minPoints,
            fasterAnswers: q.fasterAnswers,
          },
    ),
  };
}
