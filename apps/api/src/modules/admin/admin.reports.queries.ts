import type {
  AdminGuardianIssueReason,
  AdminGuardianIssueStatus,
  AdminGuardianReport,
  AdminGuardianReportsCounts,
} from "@repo/contracts";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import { createDb } from "../../db/client";
import {
  parentGuardianReport,
  parentStudentLink,
} from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { decodeCursor, encodeCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";

const reporterUser = alias(user, "reporter_user");
const studentUser = alias(user, "report_student_user");
const targetUser = alias(user, "report_target_user");

const VALID_REASONS = new Set<AdminGuardianIssueReason>([
  "unrecognized-person",
  "remove-access",
  "wrong-relationship",
  "privacy-concern",
  "other",
]);

function toReason(raw: string): AdminGuardianIssueReason {
  return VALID_REASONS.has(raw as AdminGuardianIssueReason)
    ? (raw as AdminGuardianIssueReason)
    : "other";
}

function toStatus(raw: string): AdminGuardianIssueStatus {
  return raw === "resolved" || raw === "dismissed" ? raw : "open";
}

const reportSelect = {
  id: parentGuardianReport.id,
  reporterGuardianUserId: parentGuardianReport.reporterGuardianUserId,
  reporterName: reporterUser.name,
  reporterEmail: reporterUser.email,
  studentUserId: parentGuardianReport.studentUserId,
  studentName: studentUser.name,
  targetGuardianUserId: parentGuardianReport.targetGuardianUserId,
  targetGuardianName: parentGuardianReport.targetGuardianName,
  targetGuardianEmail: targetUser.email,
  reason: parentGuardianReport.reason,
  details: parentGuardianReport.details,
  status: parentGuardianReport.status,
  resolutionNote: parentGuardianReport.resolutionNote,
  createdAt: parentGuardianReport.createdAt,
  resolvedAt: parentGuardianReport.resolvedAt,
  activeLinkId: parentStudentLink.id,
};

function toReport(row: {
  id: string;
  reporterGuardianUserId: string;
  reporterName: string;
  reporterEmail: string;
  studentUserId: string;
  studentName: string;
  targetGuardianUserId: string | null;
  targetGuardianName: string;
  targetGuardianEmail: string | null;
  reason: string;
  details: string;
  status: string;
  resolutionNote: string | null;
  createdAt: string;
  resolvedAt: string | null;
  activeLinkId: string | null;
}): AdminGuardianReport {
  return {
    id: row.id,
    reporterGuardianUserId: row.reporterGuardianUserId,
    reporterName: row.reporterName,
    reporterEmail: row.reporterEmail,
    studentUserId: row.studentUserId,
    studentName: row.studentName,
    targetGuardianUserId: row.targetGuardianUserId,
    targetGuardianName: row.targetGuardianName,
    targetGuardianEmail: row.targetGuardianEmail,
    targetStillLinked: Boolean(row.activeLinkId),
    reason: toReason(row.reason),
    details: row.details,
    status: toStatus(row.status),
    resolutionNote: row.resolutionNote,
    createdAt: row.createdAt,
    resolvedAt: row.resolvedAt,
  };
}

export async function guardianReportsCounts(
  d1: D1Database,
): Promise<AdminGuardianReportsCounts> {
  const row = await d1
    .prepare(
      `SELECT
         SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS openCount,
         SUM(CASE WHEN status != 'open' THEN 1 ELSE 0 END) AS closedCount
       FROM parent_guardian_report`,
    )
    .first<{ openCount: number | null; closedCount: number | null }>();
  return {
    open: row?.openCount ?? 0,
    closed: row?.closedCount ?? 0,
  };
}

export async function getAdminGuardianReport(d1: D1Database, id: string) {
  const [row] = await createDb(d1)
    .select(reportSelect)
    .from(parentGuardianReport)
    .innerJoin(
      reporterUser,
      eq(parentGuardianReport.reporterGuardianUserId, reporterUser.id),
    )
    .innerJoin(
      studentUser,
      eq(parentGuardianReport.studentUserId, studentUser.id),
    )
    .leftJoin(
      targetUser,
      eq(parentGuardianReport.targetGuardianUserId, targetUser.id),
    )
    .leftJoin(
      parentStudentLink,
      and(
        eq(
          parentStudentLink.guardianUserId,
          parentGuardianReport.targetGuardianUserId,
        ),
        eq(parentStudentLink.studentUserId, parentGuardianReport.studentUserId),
      ),
    )
    .where(eq(parentGuardianReport.id, id))
    .limit(1);
  if (!row) {
    throw new AppError(
      "GUARDIAN_REPORT_NOT_FOUND",
      "Guardian safety report was not found",
      404,
    );
  }
  return toReport(row);
}

export async function listAdminGuardianReports(
  d1: D1Database,
  input: { status: "open" | "closed"; cursor?: string; limit: number },
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const filters = [
    input.status === "open"
      ? eq(parentGuardianReport.status, "open")
      : ne(parentGuardianReport.status, "open"),
  ];
  if (cursor) {
    filters.push(
      sql`(${parentGuardianReport.createdAt}, ${parentGuardianReport.id}) < (${cursor[0]}, ${cursor[1]})`,
    );
  }

  const [rows, counts] = await Promise.all([
    createDb(d1)
      .select(reportSelect)
      .from(parentGuardianReport)
      .innerJoin(
        reporterUser,
        eq(parentGuardianReport.reporterGuardianUserId, reporterUser.id),
      )
      .innerJoin(
        studentUser,
        eq(parentGuardianReport.studentUserId, studentUser.id),
      )
      .leftJoin(
        targetUser,
        eq(parentGuardianReport.targetGuardianUserId, targetUser.id),
      )
      .leftJoin(
        parentStudentLink,
        and(
          eq(
            parentStudentLink.guardianUserId,
            parentGuardianReport.targetGuardianUserId,
          ),
          eq(
            parentStudentLink.studentUserId,
            parentGuardianReport.studentUserId,
          ),
        ),
      )
      .where(and(...filters))
      .orderBy(
        desc(parentGuardianReport.createdAt),
        desc(parentGuardianReport.id),
      )
      .limit(input.limit + 1),
    guardianReportsCounts(d1),
  ]);

  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(toReport),
    meta: {
      nextCursor: rows.length > input.limit && last ? encodeCursor(last) : null,
    },
    counts,
  };
}
