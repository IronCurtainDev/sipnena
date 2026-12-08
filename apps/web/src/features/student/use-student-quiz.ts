import { useMutation, useQuery } from "@tanstack/react-query";
import { getStudentQuiz, submitStudentQuizAttempt } from "./api-student-quiz";
import { studentKeys } from "./student-query-keys";

export function useStudentQuiz(quizId: string | undefined) {
  return useQuery({
    queryKey: studentKeys.quiz(quizId ?? ""),
    queryFn: () => getStudentQuiz(quizId!),
    enabled: Boolean(quizId),
    staleTime: 30_000,
    retry: false,
  });
}

export function useSubmitQuizAttemptMutation() {
  return useMutation({
    mutationFn: ({
      quizId,
      ...body
    }: { quizId: string } & Parameters<typeof submitStudentQuizAttempt>[1]) =>
      submitStudentQuizAttempt(quizId, body),
  });
}
