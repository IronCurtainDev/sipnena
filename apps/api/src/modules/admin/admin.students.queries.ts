import type {
  AdminGuardianRelationship,
  AdminStudent,
  AdminStudentDetail,
  AdminStudentGrade,
  AdminStudentMedium,
  AdminStudentsListQuery,
  AdminStudentsSummary,
} from "@repo/contracts";
import { and, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { parentStudentLink, studentProfile } from "../../db/schema/admin-ops";
import { aiyoLiveResult } from "../../db/schema/aiyoquiz";
import { user } from "../../db/schema/auth.generated";
import { decodeCursor, encodeCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import { initialsFromName } from "./admin.guards";

type StudentJoinedRow = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  grade: number;
  medium: string;
  avatarInitials: string;
  phone: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

const studentSelect = {
  id: user.id,
  name: user.name,
  email: user.email,
  emailVerified: user.emailVerified,
  grade: studentProfile.grade,
  medium: studentProfile.medium,
  avatarInitials: studentProfile.avatarInitials,
  phone: studentProfile.phone,
  notes: studentProfile.notes,
  status: studentProfile.status,
  createdAt: studentProfile.createdAt,
  updatedAt: studentProfile.updatedAt,
};

function toMedium(raw: string): AdminStudentMedium {
  return raw === "si" || raw === "ta" || raw === "en" ? raw : "en";
}

function toGrade(raw: number): AdminStudentGrade {
  return raw >= 6 && raw <= 11 ? (raw as AdminStudentGrade) : 6;
}

function toRelationship(raw: string): AdminGuardianRelationship {
  return raw === "mother" || raw === "father" || raw === "guardian"
    ? raw
    : "guardian";
}

function toStudent(
  row: StudentJoinedRow,
  linkedParentsCount: number,
): AdminStudent {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    emailVerified: row.emailVerified,
    grade: toGrade(row.grade),
    medium: toMedium(row.medium),
    avatarInitials: row.avatarInitials || initialsFromName(row.name),
    phone: row.phone,
    notes: row.notes,
    status: row.status === "disabled" ? "disabled" : "active",
    linkedParentsCount,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function studentSummary(
  d1: D1Database,
): Promise<AdminStudentsSummary> {
  const [counts, linked] = await Promise.all([
    d1
      .prepare(
        `SELECT
           COUNT(*) AS total,
           SUM(CASE WHEN status = 'disabled' THEN 0 ELSE 1 END) AS active,
           SUM(CASE WHEN status = 'disabled' THEN 1 ELSE 0 END) AS disabled
         FROM student_profile`,
      )
      .first<{
        total: number;
        active: number | null;
        disabled: number | null;
      }>(),
    d1
      .prepare(
        `SELECT COUNT(DISTINCT psl.student_user_id) AS linked
         FROM parent_student_link psl
         INNER JOIN student_profile sp ON sp.user_id = psl.student_user_id`,
      )
      .first<{ linked: number }>(),
  ]);
  return {
    total: counts?.total ?? 0,
    active: counts?.active ?? 0,
    disabled: counts?.disabled ?? 0,
    linkedToParent: linked?.linked ?? 0,
  };
}

export async function listAdminStudents(
  d1: D1Database,
  input: AdminStudentsListQuery,
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const filters = [];
  if (input.status !== "all") {
    filters.push(eq(studentProfile.status, input.status));
  }
  if (input.grade !== "all") {
    filters.push(eq(studentProfile.grade, input.grade));
  }
  if (input.medium !== "all") {
    filters.push(eq(studentProfile.medium, input.medium));
  }
  if (input.search) {
    const pattern = `%${input.search}%`;
    filters.push(or(like(user.name, pattern), like(user.email, pattern)));
  }
  if (cursor) {
    filters.push(
      sql`(${studentProfile.createdAt}, ${studentProfile.userId}) < (${cursor[0]}, ${cursor[1]})`,
    );
  }

  const db = createDb(d1);
  const [rows, summary] = await Promise.all([
    db
      .select(studentSelect)
      .from(studentProfile)
      .innerJoin(user, eq(studentProfile.userId, user.id))
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(studentProfile.createdAt), desc(studentProfile.userId))
      .limit(input.limit + 1),
    studentSummary(d1),
  ]);

  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  const studentIds = page.map((row) => row.id);
  const countsMap = new Map<string, number>();
  if (studentIds.length > 0) {
    const linkRows = await db
      .select({
        studentUserId: parentStudentLink.studentUserId,
      })
      .from(parentStudentLink)
      .where(inArray(parentStudentLink.studentUserId, studentIds));
    for (const link of linkRows) {
      countsMap.set(
        link.studentUserId,
        (countsMap.get(link.studentUserId) ?? 0) + 1,
      );
    }
  }

  return {
    data: page.map((row) => toStudent(row, countsMap.get(row.id) ?? 0)),
    meta: {
      nextCursor: rows.length > input.limit && last ? encodeCursor(last) : null,
    },
    summary,
  };
}

export async function getAdminStudent(
  d1: D1Database,
  id: string,
): Promise<AdminStudentDetail> {
  const db = createDb(d1);
  const [row] = await db
    .select(studentSelect)
    .from(studentProfile)
    .innerJoin(user, eq(studentProfile.userId, user.id))
    .where(eq(studentProfile.userId, id))
    .limit(1);
  if (!row) {
    throw new AppError("STUDENT_NOT_FOUND", "Student was not found", 404);
  }

  const [guardianRows, quizStats] = await Promise.all([
    db
      .select({
        linkId: parentStudentLink.id,
        guardianUserId: parentStudentLink.guardianUserId,
        name: user.name,
        email: user.email,
        relationship: parentStudentLink.relationship,
        createdAt: parentStudentLink.createdAt,
      })
      .from(parentStudentLink)
      .innerJoin(user, eq(parentStudentLink.guardianUserId, user.id))
      .where(eq(parentStudentLink.studentUserId, id))
      .orderBy(desc(parentStudentLink.createdAt)),
    db
      .select({
        score: aiyoLiveResult.score,
        correctCount: aiyoLiveResult.correctCount,
      })
      .from(aiyoLiveResult)
      .where(eq(aiyoLiveResult.userId, id)),
  ]);

  let totalCorrect = 0;
  let bestScore: number | null = null;
  for (const item of quizStats) {
    totalCorrect += item.correctCount;
    bestScore =
      bestScore === null ? item.score : Math.max(bestScore, item.score);
  }

  return {
    ...toStudent(row, guardianRows.length),
    guardians: guardianRows.map((g) => ({
      linkId: g.linkId,
      guardianUserId: g.guardianUserId,
      name: g.name,
      email: g.email,
      relationship: toRelationship(g.relationship),
      createdAt: g.createdAt,
    })),
    quizActivity: {
      sessionsPlayed: quizStats.length,
      totalCorrect,
      bestScore,
    },
  };
}
