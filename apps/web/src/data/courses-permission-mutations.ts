import type {
  CourseAccessRequest,
  CourseStoreState,
  Enrollment,
} from "./course-types";
import { updateCourseStore } from "./courses-store-core";
import { StudentMutationError } from "./courses-student-mutations";
import {
  requireActiveTeacher,
  TeacherMutationError,
} from "./courses-teacher-mutations";

function assertCourseOwner(state: CourseStoreState, courseId: string): void {
  const teacher = requireActiveTeacher();
  const course = state.courses.find((c) => c.id === courseId);
  if (!course) {
    throw new TeacherMutationError("Course not found.");
  }
  if (course.teacherId && course.teacherId !== teacher.id) {
    throw new TeacherMutationError(
      "Only the course owner teacher can manage student access.",
    );
  }
}

export function requestCourseAccess(
  courseId: string,
  explicitStudentId?: string,
): CourseAccessRequest {
  const now = new Date().toISOString();
  let created!: CourseAccessRequest;
  updateCourseStore((prev) => {
    const studentId = explicitStudentId ?? prev.activeStudentId;
    if (!studentId) {
      throw new StudentMutationError(
        "Sign in as a student to request course access.",
      );
    }
    const student = prev.students.find((s) => s.id === studentId);
    if (!student) {
      throw new StudentMutationError("Student account not found.");
    }
    const course = prev.courses.find((c) => c.id === courseId);
    if (!course || course.status !== "published") {
      throw new StudentMutationError("Course is not available.");
    }
    const existing = (prev.accessRequests ?? []).find(
      (r) => r.courseId === courseId && r.studentId === studentId,
    );
    if (existing) {
      if (existing.status === "rejected") {
        throw new StudentMutationError(
          "Your access request for this course was declined by the teacher.",
        );
      }
      created = existing;
      return prev;
    }
    created = {
      id: `req-${Date.now()}-${studentId}-${courseId}`,
      courseId,
      studentId,
      studentName: student.name,
      status: "pending",
      requestedAt: now,
    };
    return {
      ...prev,
      accessRequests: [created, ...(prev.accessRequests ?? [])],
    };
  });
  return created;
}

export function setCourseStudentPermissions(
  courseId: string,
  allowedStudentIds: string[],
): void {
  const allowed = new Set(allowedStudentIds);
  const now = new Date().toISOString();
  updateCourseStore((prev) => {
    assertCourseOwner(prev, courseId);
    const keptOtherCourses = prev.enrollments.filter(
      (e) => e.courseId !== courseId || allowed.has(e.studentId),
    );
    const existingForCourse = new Set(
      keptOtherCourses
        .filter(
          (e) =>
            e.courseId === courseId &&
            (e.source === "teacher-grant" || e.source === "class-assignment"),
        )
        .map((e) => e.studentId),
    );
    const additions: Enrollment[] = [...allowed]
      .filter((sid) => !existingForCourse.has(sid))
      .map((studentId) => ({
        id: `enr-${Date.now()}-${studentId}-${courseId}`,
        studentId,
        courseId,
        source: "teacher-grant",
        enrolledAt: now,
      }));
    const accessRequests = (prev.accessRequests ?? []).map((r) => {
      if (r.courseId !== courseId) return r;
      return {
        ...r,
        status: allowed.has(r.studentId)
          ? ("approved" as const)
          : ("rejected" as const),
        decidedAt: now,
      };
    });
    return {
      ...prev,
      enrollments: [...keptOtherCourses, ...additions],
      accessRequests,
    };
  });
}

export function grantStudentCourseAccess(
  courseId: string,
  studentId: string,
): void {
  const now = new Date().toISOString();
  updateCourseStore((prev) => {
    assertCourseOwner(prev, courseId);
    const exists = prev.enrollments.some(
      (e) =>
        e.courseId === courseId &&
        e.studentId === studentId &&
        (e.source === "teacher-grant" || e.source === "class-assignment"),
    );
    const enrollments = exists
      ? prev.enrollments
      : [
          ...prev.enrollments,
          {
            id: `enr-${Date.now()}-${studentId}-${courseId}`,
            studentId,
            courseId,
            source: "teacher-grant" as const,
            enrolledAt: now,
          },
        ];
    const accessRequests = (prev.accessRequests ?? []).map((r) =>
      r.courseId === courseId && r.studentId === studentId
        ? { ...r, status: "approved" as const, decidedAt: now }
        : r,
    );
    return { ...prev, enrollments, accessRequests };
  });
}

export function revokeStudentCourseAccess(
  courseId: string,
  studentId: string,
): void {
  const now = new Date().toISOString();
  updateCourseStore((prev) => {
    assertCourseOwner(prev, courseId);
    const accessRequests = (prev.accessRequests ?? []).map((r) =>
      r.courseId === courseId && r.studentId === studentId
        ? { ...r, status: "rejected" as const, decidedAt: now }
        : r,
    );
    return {
      ...prev,
      enrollments: prev.enrollments.filter(
        (e) => !(e.courseId === courseId && e.studentId === studentId),
      ),
      accessRequests,
    };
  });
}

export function approveCourseAccessRequest(requestId: string): void {
  updateCourseStore((prev) => {
    const req = (prev.accessRequests ?? []).find((r) => r.id === requestId);
    if (!req) throw new TeacherMutationError("Access request not found.");
    assertCourseOwner(prev, req.courseId);
    const now = new Date().toISOString();
    const exists = prev.enrollments.some(
      (e) =>
        e.courseId === req.courseId &&
        e.studentId === req.studentId &&
        (e.source === "teacher-grant" || e.source === "class-assignment"),
    );
    return {
      ...prev,
      enrollments: exists
        ? prev.enrollments
        : [
            ...prev.enrollments,
            {
              id: `enr-${Date.now()}-${req.studentId}-${req.courseId}`,
              studentId: req.studentId,
              courseId: req.courseId,
              source: "teacher-grant",
              enrolledAt: now,
            },
          ],
      accessRequests: (prev.accessRequests ?? []).map((r) =>
        r.id === requestId
          ? { ...r, status: "approved" as const, decidedAt: now }
          : r,
      ),
    };
  });
}

export function rejectCourseAccessRequest(requestId: string): void {
  updateCourseStore((prev) => {
    const req = (prev.accessRequests ?? []).find((r) => r.id === requestId);
    if (!req) throw new TeacherMutationError("Access request not found.");
    assertCourseOwner(prev, req.courseId);
    const now = new Date().toISOString();
    return {
      ...prev,
      enrollments: prev.enrollments.filter(
        (e) => !(e.courseId === req.courseId && e.studentId === req.studentId),
      ),
      accessRequests: (prev.accessRequests ?? []).map((r) =>
        r.id === requestId
          ? { ...r, status: "rejected" as const, decidedAt: now }
          : r,
      ),
    };
  });
}
