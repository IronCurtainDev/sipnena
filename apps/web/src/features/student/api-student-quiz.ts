import type {
  StudentPlayQuiz,
  StudentQuizAttemptRequest,
  StudentQuizAttemptResult,
} from "@repo/contracts";
import { queryClient } from "@/lib/api/query-client";
import { request } from "@/lib/api/request";
import { studentKeys } from "./student-query-keys";

const base = "/api/v1/student/courses";

export async function getStudentQuiz(quizId: string) {
  return (
    await request<{ data: StudentPlayQuiz }>(
      `${base}/quizzes/${encodeURIComponent(quizId)}`,
    )
  ).data;
}

export async function submitStudentQuizAttempt(
  quizId: string,
  body: StudentQuizAttemptRequest,
) {
  const res = await request<{ data: StudentQuizAttemptResult }>(
    `${base}/quizzes/${encodeURIComponent(quizId)}/attempts`,
    { method: "POST", body: JSON.stringify(body) },
  );
  await queryClient.invalidateQueries({ queryKey: studentKeys.all });
  return res.data;
}
