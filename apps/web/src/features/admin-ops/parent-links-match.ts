export type StudentMatchKind = "exact-email" | "exact-name" | "none";

export interface MatchableRequest {
  studentId?: string | null;
  studentUserId?: string | null;
  childName: string;
  childEmail?: string | null;
  childGrade?: number | null;
  childMedium?: string | null;
}

export interface MatchableStudent {
  id: string;
  name: string;
  email: string;
  grade: number;
  medium: string;
}

export function matchStudentForRequest(
  request: MatchableRequest,
  students: MatchableStudent[],
): { studentId: string; matchKind: StudentMatchKind } {
  const existingId = request.studentUserId ?? request.studentId;
  if (existingId) {
    const byId = students.find((s) => s.id === existingId);
    if (byId) return { studentId: byId.id, matchKind: "exact-email" };
  }
  if (request.childEmail) {
    const query = request.childEmail.trim().toLowerCase();
    const emailMatches = students.filter(
      (s) => s.email.toLowerCase() === query,
    );
    if (emailMatches.length === 1) {
      return { studentId: emailMatches[0]!.id, matchKind: "exact-email" };
    }
  }
  const nameQuery = request.childName.trim().toLowerCase();
  if (!nameQuery) return { studentId: "", matchKind: "none" };
  const nameMatches = students.filter(
    (s) =>
      s.name.toLowerCase() === nameQuery &&
      (!request.childGrade || s.grade === request.childGrade) &&
      (!request.childMedium || s.medium === request.childMedium),
  );
  if (nameMatches.length === 1) {
    return { studentId: nameMatches[0]!.id, matchKind: "exact-name" };
  }
  return { studentId: "", matchKind: "none" };
}
