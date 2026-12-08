import { describe, expect, it } from "vitest";
import { apiCall, createTracingFixture } from "./learning-tracing-fixture";

describe("learning tracing, parent detailed report, and teacher student dossier", () => {
  it("traces lesson opens, watch time, notes, quizzes, assignments, and doubts across student, parent, and teacher APIs", async () => {
    const {
      teacher,
      student,
      parent,
      outsiderParent,
      course,
      quiz,
      videoLesson,
      quizLesson,
      assignLesson,
    } = await createTracingFixture();

    await apiCall("/api/v1/student/courses/progress", student.token, "POST", {
      courseId: course.id,
      lessonId: videoLesson.id,
      status: "in-progress",
      markOpened: true,
    });
    await apiCall("/api/v1/student/courses/progress", student.token, "POST", {
      courseId: course.id,
      lessonId: videoLesson.id,
      status: "in-progress",
      lastPositionSec: 45,
      watchedDeltaSec: 45,
      durationSec: 634,
      watchedRanges: [[0, 45]],
    });
    await apiCall("/api/v1/student/courses/progress", student.token, "POST", {
      courseId: course.id,
      lessonId: videoLesson.id,
      status: "in-progress",
      studentNotes: "CPU turns raw data into information.",
    });

    // Dragging straight to the end or replaying only the intro cannot complete a video.
    const scrubEndRes = await apiCall(
      "/api/v1/student/courses/progress",
      student.token,
      "POST",
      {
        courseId: course.id,
        lessonId: videoLesson.id,
        status: "completed",
        lastPositionSec: 634,
        watchedDeltaSec: 10,
        durationSec: 634,
        watchedRanges: [[624, 634]],
      },
    );
    expect(scrubEndRes.status).toBe(400);

    const loopIntroRes = await apiCall(
      "/api/v1/student/courses/progress",
      student.token,
      "POST",
      {
        courseId: course.id,
        lessonId: videoLesson.id,
        status: "completed",
        lastPositionSec: 45,
        watchedDeltaSec: 540,
        durationSec: 634,
        watchedRanges: [[0, 45]],
      },
    );
    expect(loopIntroRes.status).toBe(400);

    // Genuine unique watched ranges >= 90% complete the video cleanly.
    const completeRes = await apiCall(
      "/api/v1/student/courses/progress",
      student.token,
      "POST",
      {
        courseId: course.id,
        lessonId: videoLesson.id,
        status: "completed",
        lastPositionSec: 590,
        watchedDeltaSec: 545,
        durationSec: 634,
        watchedRanges: [
          [45, 340],
          [335, 590],
        ],
      },
    );
    expect(completeRes.status, await completeRes.clone().text()).toBe(200);

    // Rewatching a completed lesson must keep status=completed and accumulate watch time.
    const rewatchRes = await apiCall(
      "/api/v1/student/courses/progress",
      student.token,
      "POST",
      {
        courseId: course.id,
        lessonId: videoLesson.id,
        status: "in-progress",
        lastPositionSec: 70,
        watchedDeltaSec: 25,
      },
    );
    expect(rewatchRes.status).toBe(200);
    const rewatch = (
      (await rewatchRes.json()) as {
        data: {
          status: string;
          watchedSec: number;
          watchedPercent: number;
          lastPositionSec: number;
          studentNotes: string;
        };
      }
    ).data;
    expect(rewatch.status).toBe("completed");
    expect(rewatch.watchedSec).toBe(615);
    expect(rewatch.watchedPercent).toBe(93);
    expect(rewatch.lastPositionSec).toBe(70);
    expect(rewatch.studentNotes).toContain("CPU");

    const attemptRes = await apiCall(
      `/api/v1/student/courses/quizzes/${quiz.id}/attempts`,
      student.token,
      "POST",
      { courseId: course.id, lessonId: quizLesson.id, answers: [0, 1] },
    );
    expect(attemptRes.status, await attemptRes.clone().text()).toBe(200);

    const subRes = await apiCall(
      "/api/v1/student/courses/submissions",
      student.token,
      "POST",
      {
        courseId: course.id,
        lessonId: assignLesson.id,
        text: "Keyboard, Mouse, Scanner",
        maxScore: 20,
      },
    );
    expect(subRes.status, await subRes.clone().text()).toBe(201);
    const sub = ((await subRes.json()) as { data: { id: string } }).data;
    const gradeRes = await apiCall(
      `/api/v1/teacher/courses/${course.id}/submissions/${sub.id}`,
      teacher.token,
      "PATCH",
      { score: 18, teacherComment: "Great examples." },
    );
    expect(gradeRes.status, await gradeRes.clone().text()).toBe(200);

    const doubtRes = await apiCall(
      "/api/v1/student/courses/doubts",
      student.token,
      "POST",
      { courseId: course.id, body: "Is ROM volatile?" },
    );
    expect(doubtRes.status).toBe(201);
    const doubt = ((await doubtRes.json()) as { data: { id: string } }).data;
    await apiCall(
      `/api/v1/teacher/courses/${course.id}/doubts/${doubt.id}/reply`,
      teacher.token,
      "POST",
      { body: "No, ROM is non-volatile." },
    );

    const forbidden = await apiCall(
      `/api/v1/parent/children/${student.id}/report`,
      outsiderParent.token,
    );
    expect(forbidden.status).toBe(403);

    const parentReportRes = await apiCall(
      `/api/v1/parent/children/${student.id}/report`,
      parent.token,
    );
    expect(parentReportRes.status, await parentReportRes.clone().text()).toBe(
      200,
    );
    const report = (
      (await parentReportRes.json()) as {
        data: {
          summary: {
            completedLessons: number;
            totalWatchedSec: number;
            quizAttemptsCount: number;
            assignmentsGraded: number;
            doubtsAskedCount: number;
          };
          quizAttempts: Array<{
            score: number;
            total: number;
            results: unknown[];
          }>;
          assignments: Array<{
            score: number | null;
            teacherComment: string | null;
          }>;
          activity: Array<{ eventType: string }>;
        };
      }
    ).data;
    expect(report.summary.completedLessons).toBe(3);
    expect(report.summary.totalWatchedSec).toBe(615);
    expect(report.summary.quizAttemptsCount).toBe(1);
    expect(report.summary.assignmentsGraded).toBe(1);
    expect(report.summary.doubtsAskedCount).toBe(1);
    expect(report.quizAttempts[0]?.results).toHaveLength(2);
    expect(report.assignments[0]).toMatchObject({
      score: 18,
      teacherComment: "Great examples.",
    });
    expect(report.activity.map((e) => e.eventType)).toEqual(
      expect.arrayContaining([
        "lesson_opened",
        "video_progress",
        "note_saved",
        "lesson_completed",
        "quiz_submitted",
        "assignment_submitted",
        "assignment_graded",
        "doubt_asked",
        "doubt_replied",
      ]),
    );

    const overviewRes = await apiCall(
      `/api/v1/teacher/courses/${course.id}/students/overview`,
      teacher.token,
    );
    expect(overviewRes.status, await overviewRes.clone().text()).toBe(200);
    const overview = (
      (await overviewRes.json()) as {
        data: {
          cohort: { enrolledCount: number; averageCompletionPercent: number };
          students: Array<{
            studentUserId: string;
            studentEmail: string;
            totalWatchedSec: number;
          }>;
        };
      }
    ).data;
    expect(overview.cohort.enrolledCount).toBe(1);
    expect(overview.cohort.averageCompletionPercent).toBe(100);
    expect(overview.students[0]).toMatchObject({
      studentUserId: student.id,
      studentEmail: student.email,
      totalWatchedSec: 615,
    });

    const dossierRes = await apiCall(
      `/api/v1/teacher/courses/${course.id}/students/${student.id}/detail`,
      teacher.token,
    );
    expect(dossierRes.status, await dossierRes.clone().text()).toBe(200);
    const dossier = (
      (await dossierRes.json()) as {
        data: {
          lessons: Array<{ lessonId: string; studentNotes: string | null }>;
          quizAttempts: unknown[];
          assignments: unknown[];
          doubts: unknown[];
          activity: unknown[];
        };
      }
    ).data;
    expect(
      dossier.lessons.find((l) => l.lessonId === videoLesson.id)?.studentNotes,
    ).toContain("CPU");
    expect(dossier.quizAttempts).toHaveLength(1);
    expect(dossier.assignments).toHaveLength(1);
    expect(dossier.doubts).toHaveLength(1);
    expect(dossier.activity.length).toBeGreaterThanOrEqual(7);
  });
});
