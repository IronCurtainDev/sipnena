import type {
  AdminGuardianRelationship,
  AdminParentAccount,
  AdminParentLink,
  AdminParentLinksSummary,
  AdminStudentMedium,
} from "@repo/contracts";
import { and, desc, eq, inArray, like, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { createDb } from "../../db/client";
import { parentStudentLink, studentProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { decodeCursor, encodeCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import { initialsFromName } from "./admin.guards";

const guardianUser = alias(user, "guardian_user");
const studentUser = alias(user, "student_user");

export function toRelationship(raw: string): AdminGuardianRelationship {
  return raw === "mother" || raw === "father" || raw === "guardian"
    ? raw
    : "guardian";
}

export function toMedium(raw: string | null): AdminStudentMedium | null {
  return raw === "si" || raw === "ta" || raw === "en" ? raw : null;
}

export async function listAdminParents(
  d1: D1Database,
  input: { search?: string; cursor?: string; limit: number },
): Promise<{
  data: AdminParentAccount[];
  meta: { nextCursor: string | null };
}> {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const cursorMs = cursor ? Date.parse(cursor[0]) : null;
  const filters = [
    sql`(
      instr(',' || replace(COALESCE(${user.role}, ''), ' ', '') || ',', ',parent,') > 0
      OR EXISTS (SELECT 1 FROM parent_student_link psl WHERE psl.guardian_user_id = ${user.id})
      OR EXISTS (SELECT 1 FROM parent_link_request plr WHERE plr.guardian_user_id = ${user.id})
    )`,
  ];
  if (input.search) {
    const pattern = `%${input.search}%`;
    filters.push(or(like(user.name, pattern), like(user.email, pattern))!);
  }
  if (cursor && cursorMs !== null && Number.isFinite(cursorMs)) {
    filters.push(
      sql`(${user.createdAt}, ${user.id}) < (${cursorMs}, ${cursor[1]})`,
    );
  }

  const db = createDb(d1);
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(and(...filters))
    .orderBy(desc(user.createdAt), desc(user.id))
    .limit(input.limit + 1);

  const page = rows.slice(0, input.limit);
  const ids = page.map((row) => row.id);
  const linkCounts = new Map<string, number>();
  if (ids.length > 0) {
    const links = await db
      .select({ guardianUserId: parentStudentLink.guardianUserId })
      .from(parentStudentLink)
      .where(inArray(parentStudentLink.guardianUserId, ids));
    for (const link of links) {
      linkCounts.set(
        link.guardianUserId,
        (linkCounts.get(link.guardianUserId) ?? 0) + 1,
      );
    }
  }

  const data = page.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    initials: initialsFromName(row.name),
    linkedChildrenCount: linkCounts.get(row.id) ?? 0,
    createdAt: row.createdAt.toISOString(),
  }));
  const last = data.at(-1);
  return {
    data,
    meta: {
      nextCursor: rows.length > input.limit && last ? encodeCursor(last) : null,
    },
  };
}

export async function parentLinksSummary(
  d1: D1Database,
): Promise<AdminParentLinksSummary> {
  const row = await d1
    .prepare(
      `SELECT
         COUNT(*) AS activeLinks,
         COUNT(DISTINCT guardian_user_id) AS linkedParents,
         COUNT(DISTINCT student_user_id) AS linkedStudents
       FROM parent_student_link`,
    )
    .first<{
      activeLinks: number;
      linkedParents: number;
      linkedStudents: number;
    }>();
  return {
    activeLinks: row?.activeLinks ?? 0,
    linkedParents: row?.linkedParents ?? 0,
    linkedStudents: row?.linkedStudents ?? 0,
  };
}

const parentLinkSelect = {
  id: parentStudentLink.id,
  guardianUserId: parentStudentLink.guardianUserId,
  guardianName: guardianUser.name,
  guardianEmail: guardianUser.email,
  studentUserId: parentStudentLink.studentUserId,
  studentName: studentUser.name,
  studentEmail: studentUser.email,
  studentGrade: studentProfile.grade,
  studentMedium: studentProfile.medium,
  relationship: parentStudentLink.relationship,
  createdAt: parentStudentLink.createdAt,
};

function toParentLink(row: {
  id: string;
  guardianUserId: string;
  guardianName: string;
  guardianEmail: string;
  studentUserId: string;
  studentName: string;
  studentEmail: string;
  studentGrade: number | null;
  studentMedium: string | null;
  relationship: string;
  createdAt: string;
}): AdminParentLink {
  return {
    id: row.id,
    guardianUserId: row.guardianUserId,
    guardianName: row.guardianName,
    guardianEmail: row.guardianEmail,
    studentUserId: row.studentUserId,
    studentName: row.studentName,
    studentEmail: row.studentEmail,
    studentGrade:
      row.studentGrade !== null &&
      row.studentGrade >= 6 &&
      row.studentGrade <= 11
        ? row.studentGrade
        : null,
    studentMedium: toMedium(row.studentMedium),
    relationship: toRelationship(row.relationship),
    createdAt: row.createdAt,
  };
}

export async function getAdminParentLink(d1: D1Database, id: string) {
  const [row] = await createDb(d1)
    .select(parentLinkSelect)
    .from(parentStudentLink)
    .innerJoin(
      guardianUser,
      eq(parentStudentLink.guardianUserId, guardianUser.id),
    )
    .innerJoin(studentUser, eq(parentStudentLink.studentUserId, studentUser.id))
    .leftJoin(studentProfile, eq(studentProfile.userId, studentUser.id))
    .where(eq(parentStudentLink.id, id))
    .limit(1);
  if (!row) {
    throw new AppError(
      "PARENT_LINK_NOT_FOUND",
      "Parent–child link was not found",
      404,
    );
  }
  return toParentLink(row);
}

export async function listAdminParentLinks(
  d1: D1Database,
  input: {
    search?: string;
    relationship: "all" | AdminGuardianRelationship;
    cursor?: string;
    limit: number;
  },
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const filters = [];
  if (input.relationship !== "all") {
    filters.push(eq(parentStudentLink.relationship, input.relationship));
  }
  if (input.search) {
    const pattern = `%${input.search}%`;
    filters.push(
      or(
        like(guardianUser.name, pattern),
        like(guardianUser.email, pattern),
        like(studentUser.name, pattern),
        like(studentUser.email, pattern),
      ),
    );
  }
  if (cursor) {
    filters.push(
      sql`(${parentStudentLink.createdAt}, ${parentStudentLink.id}) < (${cursor[0]}, ${cursor[1]})`,
    );
  }

  const [rows, summary] = await Promise.all([
    createDb(d1)
      .select(parentLinkSelect)
      .from(parentStudentLink)
      .innerJoin(
        guardianUser,
        eq(parentStudentLink.guardianUserId, guardianUser.id),
      )
      .innerJoin(
        studentUser,
        eq(parentStudentLink.studentUserId, studentUser.id),
      )
      .leftJoin(studentProfile, eq(studentProfile.userId, studentUser.id))
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(parentStudentLink.createdAt), desc(parentStudentLink.id))
      .limit(input.limit + 1),
    parentLinksSummary(d1),
  ]);

  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(toParentLink),
    meta: {
      nextCursor: rows.length > input.limit && last ? encodeCursor(last) : null,
    },
    summary,
  };
}
