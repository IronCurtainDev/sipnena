import type { StudentAccount } from "@/data/courses";
import type { ParentLinkRequest } from "@/data/parent-guardian-links";

export type StudentMatchKind = "exact-email" | "exact-name" | "none";

export function matchStudentForRequest(
  request: ParentLinkRequest,
  students: StudentAccount[],
): { studentId: string; matchKind: StudentMatchKind } {
  if (request.studentId) {
    const byId = students.find((s) => s.id === request.studentId);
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
