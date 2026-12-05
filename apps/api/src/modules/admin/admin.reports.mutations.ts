import type {
  DismissGuardianReportRequest,
  ResolveGuardianReportRequest,
} from "@repo/contracts";
import { and, eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import {
  parentGuardianReport,
  parentStudentLink,
} from "../../db/schema/admin-ops";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { recordAdminAction } from "./admin.audit";
import { getAdminGuardianReport } from "./admin.reports.queries";

export async function resolveAdminGuardianReport(
  env: Bindings,
  actorUserId: string,
  id: string,
  input: ResolveGuardianReportRequest,
) {
  const db = createDb(env.DB);
  const [report] = await db
    .select()
    .from(parentGuardianReport)
    .where(eq(parentGuardianReport.id, id))
    .limit(1);
  if (!report) {
    throw new AppError(
      "GUARDIAN_REPORT_NOT_FOUND",
      "Guardian safety report was not found",
      404,
    );
  }
  if (report.status !== "open") {
    throw new AppError(
      "GUARDIAN_REPORT_RESOLVED",
      "This guardian report has already been closed",
      409,
    );
  }

  const isoNow = new Date().toISOString();
  const updateReport = db
    .update(parentGuardianReport)
    .set({
      status: "resolved",
      resolutionNote: input.resolutionNote?.trim() || null,
      resolvedByUserId: actorUserId,
      resolvedAt: isoNow,
    })
    .where(eq(parentGuardianReport.id, id));

  let unlinked = false;
  if (input.unlinkTarget && report.targetGuardianUserId) {
    await db.batch([
      db
        .delete(parentStudentLink)
        .where(
          and(
            eq(parentStudentLink.guardianUserId, report.targetGuardianUserId),
            eq(parentStudentLink.studentUserId, report.studentUserId),
          ),
        ),
      updateReport,
    ]);
    unlinked = true;
  } else {
    await updateReport;
  }

  await recordAdminAction(env, {
    actorUserId,
    action: unlinked
      ? "resolve-guardian-report-unlink"
      : "resolve-guardian-report",
    targetType: "guardian-report",
    targetId: id,
  });
  return getAdminGuardianReport(env.DB, id);
}

export async function dismissAdminGuardianReport(
  env: Bindings,
  actorUserId: string,
  id: string,
  input: DismissGuardianReportRequest,
) {
  const db = createDb(env.DB);
  const [report] = await db
    .select({
      id: parentGuardianReport.id,
      status: parentGuardianReport.status,
    })
    .from(parentGuardianReport)
    .where(eq(parentGuardianReport.id, id))
    .limit(1);
  if (!report) {
    throw new AppError(
      "GUARDIAN_REPORT_NOT_FOUND",
      "Guardian safety report was not found",
      404,
    );
  }
  if (report.status !== "open") {
    throw new AppError(
      "GUARDIAN_REPORT_RESOLVED",
      "This guardian report has already been closed",
      409,
    );
  }
  const isoNow = new Date().toISOString();
  await db
    .update(parentGuardianReport)
    .set({
      status: "dismissed",
      resolutionNote: input.resolutionNote?.trim() || null,
      resolvedByUserId: actorUserId,
      resolvedAt: isoNow,
    })
    .where(eq(parentGuardianReport.id, id));

  await recordAdminAction(env, {
    actorUserId,
    action: "dismiss-guardian-report",
    targetType: "guardian-report",
    targetId: id,
  });
  return getAdminGuardianReport(env.DB, id);
}
