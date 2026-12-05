import type {
  ApproveParentLinkRequest,
  RejectParentLinkRequest,
} from "@repo/contracts";
import { and, eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import {
  parentLinkRequest,
  parentStudentLink,
  studentProfile,
} from "../../db/schema/admin-ops";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { recordAdminAction } from "./admin.audit";
import { getAdminParentLinkRequest } from "./admin.link-requests.queries";

export async function approveAdminParentLinkRequest(
  env: Bindings,
  actorUserId: string,
  id: string,
  input: ApproveParentLinkRequest,
) {
  const db = createDb(env.DB);
  const [[reqRow], [student]] = await Promise.all([
    db
      .select()
      .from(parentLinkRequest)
      .where(eq(parentLinkRequest.id, id))
      .limit(1),
    db
      .select({ userId: studentProfile.userId })
      .from(studentProfile)
      .where(eq(studentProfile.userId, input.studentUserId))
      .limit(1),
  ]);
  if (!reqRow) {
    throw new AppError(
      "PARENT_LINK_REQUEST_NOT_FOUND",
      "Parent link request was not found",
      404,
    );
  }
  if (reqRow.status !== "pending") {
    throw new AppError(
      "PARENT_LINK_REQUEST_RESOLVED",
      "This parent link request has already been processed",
      409,
    );
  }
  if (!student) {
    throw new AppError("STUDENT_NOT_FOUND", "Student was not found", 404);
  }

  const relationship = input.relationship ?? reqRow.relationship;
  const isoNow = new Date().toISOString();
  const [existingLink] = await db
    .select({ id: parentStudentLink.id })
    .from(parentStudentLink)
    .where(
      and(
        eq(parentStudentLink.guardianUserId, reqRow.guardianUserId),
        eq(parentStudentLink.studentUserId, input.studentUserId),
      ),
    )
    .limit(1);

  const linkMutation = existingLink
    ? db
        .update(parentStudentLink)
        .set({ relationship, updatedAt: isoNow })
        .where(eq(parentStudentLink.id, existingLink.id))
    : db.insert(parentStudentLink).values({
        id: crypto.randomUUID(),
        guardianUserId: reqRow.guardianUserId,
        studentUserId: input.studentUserId,
        relationship,
        createdByUserId: actorUserId,
        createdAt: isoNow,
        updatedAt: isoNow,
      });

  await db.batch([
    linkMutation,
    db
      .update(parentLinkRequest)
      .set({
        status: "linked",
        studentUserId: input.studentUserId,
        resolvedByUserId: actorUserId,
        resolvedAt: isoNow,
      })
      .where(eq(parentLinkRequest.id, id)),
  ]);

  await recordAdminAction(env, {
    actorUserId,
    action: "approve-parent-link-request",
    targetType: "parent-link-request",
    targetId: id,
  });
  return getAdminParentLinkRequest(env.DB, id);
}

export async function rejectAdminParentLinkRequest(
  env: Bindings,
  actorUserId: string,
  id: string,
  input: RejectParentLinkRequest,
) {
  const db = createDb(env.DB);
  const [reqRow] = await db
    .select({ id: parentLinkRequest.id, status: parentLinkRequest.status })
    .from(parentLinkRequest)
    .where(eq(parentLinkRequest.id, id))
    .limit(1);
  if (!reqRow) {
    throw new AppError(
      "PARENT_LINK_REQUEST_NOT_FOUND",
      "Parent link request was not found",
      404,
    );
  }
  if (reqRow.status !== "pending") {
    throw new AppError(
      "PARENT_LINK_REQUEST_RESOLVED",
      "This parent link request has already been processed",
      409,
    );
  }
  const isoNow = new Date().toISOString();
  await db
    .update(parentLinkRequest)
    .set({
      status: "rejected",
      rejectionReason: input.reason?.trim() || null,
      resolvedByUserId: actorUserId,
      resolvedAt: isoNow,
    })
    .where(eq(parentLinkRequest.id, id));

  await recordAdminAction(env, {
    actorUserId,
    action: "reject-parent-link-request",
    targetType: "parent-link-request",
    targetId: id,
  });
  return getAdminParentLinkRequest(env.DB, id);
}
