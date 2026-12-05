import type {
  AdminParentAccount,
  CreateAdminParentLinkRequest,
  CreateAdminParentRequest,
} from "@repo/contracts";
import { and, eq, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { parentStudentLink, studentProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { recordAdminAction } from "./admin.audit";
import {
  assertCanEditTargetUser,
  initialsFromName,
  mergeRoleList,
  normalizeEmail,
} from "./admin.guards";
import { getAdminParentLink } from "./admin.links.queries";

type LinkActor = { userId: string; role: unknown };

export async function createAdminParent(
  env: Bindings,
  actor: LinkActor,
  input: CreateAdminParentRequest,
): Promise<AdminParentAccount> {
  const db = createDb(env.DB);
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  const nowDate = new Date();

  const [existing] = await db
    .select({
      id: user.id,
      role: user.role,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(sql`lower(${user.email}) = ${email}`)
    .limit(1);

  let parentId: string;
  let createdAt: Date;
  if (existing) {
    assertCanEditTargetUser(actor.role, existing.role);
    parentId = existing.id;
    createdAt = existing.createdAt;
    await db
      .update(user)
      .set({
        name,
        emailVerified: true,
        role: mergeRoleList(existing.role, ["parent"]),
        updatedAt: nowDate,
      })
      .where(eq(user.id, parentId));
  } else {
    parentId = crypto.randomUUID();
    createdAt = nowDate;
    await db.insert(user).values({
      id: parentId,
      name,
      email,
      emailVerified: true,
      role: "parent,user",
      banned: false,
      createdAt: nowDate,
      updatedAt: nowDate,
    });
  }

  const links = await db
    .select({ id: parentStudentLink.id })
    .from(parentStudentLink)
    .where(eq(parentStudentLink.guardianUserId, parentId));

  await recordAdminAction(env, {
    actorUserId: actor.userId,
    action: "create-parent",
    targetType: "user",
    targetId: parentId,
  });

  return {
    id: parentId,
    name,
    email,
    initials: initialsFromName(name),
    linkedChildrenCount: links.length,
    createdAt: createdAt.toISOString(),
  };
}

export async function createAdminParentLink(
  env: Bindings,
  actor: LinkActor,
  input: CreateAdminParentLinkRequest,
) {
  const db = createDb(env.DB);
  const [[guardian], [student]] = await Promise.all([
    db
      .select({ id: user.id, role: user.role })
      .from(user)
      .where(eq(user.id, input.guardianUserId))
      .limit(1),
    db
      .select({ userId: studentProfile.userId })
      .from(studentProfile)
      .where(eq(studentProfile.userId, input.studentUserId))
      .limit(1),
  ]);
  if (!guardian) {
    throw new AppError(
      "PARENT_NOT_FOUND",
      "Parent or guardian account was not found",
      404,
    );
  }
  if (!student) {
    throw new AppError("STUDENT_NOT_FOUND", "Student was not found", 404);
  }
  assertCanEditTargetUser(actor.role, guardian.role);

  const isoNow = new Date().toISOString();
  const [existing] = await db
    .select({ id: parentStudentLink.id })
    .from(parentStudentLink)
    .where(
      and(
        eq(parentStudentLink.guardianUserId, input.guardianUserId),
        eq(parentStudentLink.studentUserId, input.studentUserId),
      ),
    )
    .limit(1);

  const linkId = existing?.id ?? crypto.randomUUID();
  const nextRole = mergeRoleList(guardian.role, ["parent"]);
  if (existing) {
    await db.batch([
      db
        .update(parentStudentLink)
        .set({ relationship: input.relationship, updatedAt: isoNow })
        .where(eq(parentStudentLink.id, linkId)),
      db
        .update(user)
        .set({ role: nextRole, updatedAt: new Date(isoNow) })
        .where(eq(user.id, guardian.id)),
    ]);
  } else {
    await db.batch([
      db.insert(parentStudentLink).values({
        id: linkId,
        guardianUserId: input.guardianUserId,
        studentUserId: input.studentUserId,
        relationship: input.relationship,
        createdByUserId: actor.userId,
        createdAt: isoNow,
        updatedAt: isoNow,
      }),
      db
        .update(user)
        .set({ role: nextRole, updatedAt: new Date(isoNow) })
        .where(eq(user.id, guardian.id)),
    ]);
  }

  await recordAdminAction(env, {
    actorUserId: actor.userId,
    action: "create-parent-link",
    targetType: "parent-link",
    targetId: linkId,
  });
  return getAdminParentLink(env.DB, linkId);
}

export async function deleteAdminParentLink(
  env: Bindings,
  actorUserId: string,
  id: string,
) {
  const db = createDb(env.DB);
  const [existing] = await db
    .select({ id: parentStudentLink.id })
    .from(parentStudentLink)
    .where(eq(parentStudentLink.id, id))
    .limit(1);
  if (!existing) {
    throw new AppError(
      "PARENT_LINK_NOT_FOUND",
      "Parent–child link was not found",
      404,
    );
  }
  await db.delete(parentStudentLink).where(eq(parentStudentLink.id, id));
  await recordAdminAction(env, {
    actorUserId,
    action: "delete-parent-link",
    targetType: "parent-link",
    targetId: id,
  });
}
