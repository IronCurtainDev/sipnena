import type { PublishStatus, Course } from "@/data/courses";
import { addCourseLesson } from "./api-courses-curriculum";
import { saveCourseQuiz } from "./api-courses-learning";
import type { ParsedQuizPayload } from "./quiz-json-parser";
import type { NewQuizInput } from "./quiz-create-form";
export async function createQuizFromForm(input: NewQuizInput) {
  const quiz = await saveCourseQuiz({
    title: input.title,
    courseId: input.courseId,
    unitId: input.sectionId,
    subject: input.subject,
    grade: input.grade as Course["grade"],
    passMark: 1,
    retriesAllowed: "unlimited",
    dueAt: input.dueAt ?? null,
    status: input.status,
    questions: [
      {
        prompt: input.prompt,
        options: [...input.options],
        correctIndex: input.correctIndex,
        explanation: input.explanation,
        subject: input.subject,
        grade: input.grade as Course["grade"],
      },
    ],
  });
  await addCourseLesson(input.courseId, {
    unitId: input.sectionId,
    title: input.title,
    kind: "quiz",
    quizId: quiz.id,
    dueAt: input.dueAt ?? null,
  });
  return quiz;
}

export async function importQuizPayloads(
  payloads: ParsedQuizPayload[],
  placement: {
    courseId: string;
    sectionId: string;
    statusOverride?: PublishStatus;
  },
) {
  for (const item of payloads) {
    const status = placement.statusOverride ?? item.status;
    const quiz = await saveCourseQuiz({
      title: item.title,
      courseId: placement.courseId,
      unitId: placement.sectionId,
      subject: item.subject,
      grade: item.grade,
      passMark: item.passMark,
      retriesAllowed: "unlimited",
      status,
      questions: item.questions.map((q) => ({
        prompt: q.prompt,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        subject: item.subject,
        grade: item.grade,
        difficulty: q.difficulty,
      })),
    });
    await addCourseLesson(placement.courseId, {
      unitId: placement.sectionId,
      title: item.title,
      kind: "quiz",
      quizId: quiz.id,
    });
  }
}
