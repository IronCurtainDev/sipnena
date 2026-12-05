import type {
  AdminParentLinkRequest,
  AdminParentLinkRequestStatus,
  AdminParentLinkRequestsCounts,
} from "@repo/contracts";
import { and, desc, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { createDb } from "../../db/client";
import { parentLinkRequest } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { decodeCursor, encodeCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import { initialsFromName } from "./admin.guards";
import { toMedium, toRelationship } from "./admin.links.queries";

const guardianUser = alias(user, "req_guardian_user");
const studentUser = alias(user, "req_student_user");

function toRequestStatus(raw: string): AdminParentLinkRequestStatus {
  return raw === "linked" || raw === "rejected" ? raw : "pending";
}

const requestSelect = {
  id: parentLinkRequest.id,
  guardianUserId: parentLinkRequest.guardianUserId,
  guardianName: guardianUser.name,
  guardianEmail: guardianUser.email,
  studentUserId: parentLinkRequest.studentUserId,
  matchedStudentName: studentUser.name,
  childName: parentLinkRequest.childName,
  childEmail: parentLinkRequest.childEmail,
  childGrade: parentLinkRequest.childGrade,
  childMedium: parentLinkRequest.childMedium,
  contactPhone: parentLinkRequest.contactPhone,
  relationship: parentLinkRequest.relationship,
  note: parentLinkRequest.note,
  status: parentLinkRequest.status,
  rejectionReason: parentLinkRequest.rejectionReason,
  createdAt: parentLinkRequest.createdAt,
  resolvedAt: parentLinkRequest.resolvedAt,
};

function toParentLinkRequest(row: {
  id: string;
  guardianUserId: string;
  guardianName: string;
  guardianEmail: string;
  studentUserId: string | null;
  matchedStudentName: string | null;
  childName: string;
  childEmail: string | null;
  childGrade: number | null;
  childMedium: string | null;
  contactPhone: string | null;
  relationship: string;
  note: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  resolvedAt: string | null;
}): AdminParentLinkRequest {
  return {
    id: row.id,
    guardianUserId: row.guardianUserId,
    guardianName: row.guardianName,
    guardianEmail: row.guardianEmail,
    guardianInitials: initialsFromName(row.guardianName),
    studentUserId: row.studentUserId,
    matchedStudentName: row.matchedStudentName,
    childName: row.childName,
    childEmail: row.childEmail,
    childGrade:
      row.childGrade !== null && row.childGrade >= 6 && row.childGrade <= 11
        ? row.childGrade
        : null,
    childMedium: toMedium(row.childMedium),
    contactPhone: row.contactPhone,
    relationship: toRelationship(row.relationship),
    note: row.note,
    status: toRequestStatus(row.status),
    rejectionReason: row.rejectionReason,
    createdAt: row.createdAt,
    resolvedAt: row.resolvedAt,
  };
}

export async function parentLinkRequestCounts(
  d1: D1Database,
): Promise<AdminParentLinkRequestsCounts> {
  const row = await d1
    .prepare(
      `SELECT
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
         SUM(CASE WHEN status = 'linked' THEN 1 ELSE 0 END) AS linked,
         SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected
       FROM parent_link_request`,
    )
    .first<{
      pending: number | null;
      linked: number | null;
      rejected: number | null;
    }>();
  return {
    pending: row?.pending ?? 0,
    linked: row?.linked ?? 0,
    rejected: row?.rejected ?? 0,
  };
}

export async function getAdminParentLinkRequest(d1: D1Database, id: string) {
  const [row] = await createDb(d1)
    .select(requestSelect)
    .from(parentLinkRequest)
    .innerJoin(
      guardianUser,
      eq(parentLinkRequest.guardianUserId, guardianUser.id),
    )
    .leftJoin(studentUser, eq(parentLinkRequest.studentUserId, studentUser.id))
    .where(eq(parentLinkRequest.id, id))
    .limit(1);
  if (!row) {
    throw new AppError(
      "PARENT_LINK_REQUEST_NOT_FOUND",
      "Parent link request was not found",
      404,
    );
  }
  return toParentLinkRequest(row);
}

export async function listAdminParentLinkRequests(
  d1: D1Database,
  input: {
    status: AdminParentLinkRequestStatus;
    cursor?: string;
    limit: number;
  },
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const filters = [eq(parentLinkRequest.status, input.status)];
  if (cursor) {
    filters.push(
      sql`(${parentLinkRequest.createdAt}, ${parentLinkRequest.id}) < (${cursor[0]}, ${cursor[1]})`,
    );
  }

  const [rows, counts] = await Promise.all([
    createDb(d1)
      .select(requestSelect)
      .from(parentLinkRequest)
      .innerJoin(
        guardianUser,
        eq(parentLinkRequest.guardianUserId, guardianUser.id),
      )
      .leftJoin(
        studentUser,
        eq(parentLinkRequest.studentUserId, studentUser.id),
      )
      .where(and(...filters))
      .orderBy(desc(parentLinkRequest.createdAt), desc(parentLinkRequest.id))
      .limit(input.limit + 1),
    parentLinkRequestCounts(d1),
  ]);

  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(toParentLinkRequest),
    meta: {
      nextCursor: rows.length > input.limit && last ? encodeCursor(last) : null,
    },
    counts,
  };
}
