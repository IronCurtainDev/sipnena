import { Navigate } from "@tanstack/react-router";

/** Legacy route — quizzes live under Exam Prep. */
export function TeacherQuizzesScreen() {
  return (
    <Navigate to="/teacher/exam-prep" search={{ tab: "quizzes" }} replace />
  );
}
