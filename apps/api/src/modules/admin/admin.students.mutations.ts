import type {
  AdminStudentStatus,
  CreateAdminStudentRequest,
  UpdateAdminStudentRequest,
} from "@repo/contracts";
import { eq, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { studentProfile } from "../../db/schema/admin-ops";
import { session, user } from "../../db/schema/auth.generated";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { recordAdminAction } from "./admin.audit";
import {
  assertCanDisableTargetUser,
  assertCanEditTargetUser,
  initialsFromName,
  mergeRoleList,
  normalizeEmail,
} from "./admin.guards";
import { getAdminStudent } from "./admin.students.queries";

type StudentActor = { userId: string; role: unknown };

export async function createAdminStudent(
  env: Bindings,
  actor: StudentActor,
  input: CreateAdminStudentRequest,
) {
  const db = createDb(env.DB);
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  const initials = input.avatarInitials?.trim() || initialsFromName(name);
  const phone = input.phone?.trim() || null;
  const notes = input.notes?.trim() || null;
  const isoNow = new Date().toISOString();
  const nowDate = new Date(isoNow);

  const [existing] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(sql`lower(${user.email}) = ${email}`)
    .limit(1);

  let studentId: string;
  if (existing) {
    assertCanEditTargetUser(actor.role, existing.role);
    const [existingProfile] = await db
      .select({ userId: studentProfile.userId })
      .from(studentProfile)
      .where(eq(studentProfile.userId, existing.id))
      .limit(1);
    if (existingProfile) {
      throw new AppError(
        "STUDENT_ALREADY_EXISTS",
        "A student with this email already exists",
        409,
      );
    }
    studentId = existing.id;
    await db.batch([
      db
        .update(user)
        .set({
          name,
          emailVerified: true,
          role: mergeRoleList(existing.role, ["student"]),
          updatedAt: nowDate,
        })
        .where(eq(user.id, studentId)),
      db.insert(studentProfile).values({
        userId: studentId,
        grade: input.grade,
        medium: input.medium,
        avatarInitials: initials,
        phone,
        notes,
        status: "active",
        createdAt: isoNow,
        updatedAt: isoNow,
      }),
    ]);
  } else {
    studentId = crypto.randomUUID();
    await db.batch([
      db.insert(user).values({
        id: studentId,
        name,
        email,
        emailVerified: true,
        role: "student,user",
        banned: false,
        createdAt: nowDate,
        updatedAt: nowDate,
      }),
      db.insert(studentProfile).values({
        userId: studentId,
        grade: input.grade,
        medium: input.medium,
        avatarInitials: initials,
        phone,
        notes,
        status: "active",
        createdAt: isoNow,
        updatedAt: isoNow,
      }),
    ]);
  }

  await recordAdminAction(env, {
    actorUserId: actor.userId,
    action: "create-student",
    targetType: "student",
    targetId: studentId,
  });
  return getAdminStudent(env.DB, studentId);
}

export async function updateAdminStudent(
  env: Bindings,
  actor: StudentActor,
  id: string,
  input: UpdateAdminStudentRequest,
) {
  const db = createDb(env.DB);
  const [existing] = await db
    .select({
      userId: studentProfile.userId,
      role: user.role,
      name: user.name,
      email: user.email,
    })
    .from(studentProfile)
    .innerJoin(user, eq(studentProfile.userId, user.id))
    .where(eq(studentProfile.userId, id))
    .limit(1);
  if (!existing) {
    throw new AppError("STUDENT_NOT_FOUND", "Student was not found", 404);
  }
  assertCanEditTargetUser(actor.role, existing.role);

  const nextEmail = input.email ? normalizeEmail(input.email) : undefined;
  if (nextEmail && nextEmail !== existing.email.toLowerCase()) {
    const [clash] = await db
      .select({ id: user.id })
      .from(user)
      .where(sql`lower(${user.email}) = ${nextEmail}`)
      .limit(1);
    if (clash && clash.id !== id) {
      throw new AppError(
        "EMAIL_ALREADY_IN_USE",
        "Another account already uses this email",
        409,
      );
    }
  }

  const nextName = input.name?.trim() ?? existing.name;
  const isoNow = new Date().toISOString();
  const userPatch: Partial<typeof user.$inferInsert> = {
    updatedAt: new Date(isoNow),
  };
  if (input.name !== undefined) userPatch.name = nextName;
  if (nextEmail !== undefined) userPatch.email = nextEmail;

  const profilePatch: Partial<typeof studentProfile.$inferInsert> = {
    updatedAt: isoNow,
  };
  if (input.grade !== undefined) profilePatch.grade = input.grade;
  if (input.medium !== undefined) profilePatch.medium = input.medium;
  if (input.phone !== undefined) {
    profilePatch.phone = input.phone?.trim() || null;
  }
  if (input.notes !== undefined) {
    profilePatch.notes = input.notes?.trim() || null;
  }
  if (input.avatarInitials !== undefined) {
    profilePatch.avatarInitials =
      input.avatarInitials.trim() || initialsFromName(nextName);
  }

  await db.batch([
    db.update(user).set(userPatch).where(eq(user.id, id)),
    db
      .update(studentProfile)
      .set(profilePatch)
      .where(eq(studentProfile.userId, id)),
  ]);
  await recordAdminAction(env, {
    actorUserId: actor.userId,
    action: "update-student",
    targetType: "student",
    targetId: id,
  });
  return getAdminStudent(env.DB, id);
}

export async function setAdminStudentStatus(
  env: Bindings,
  actor: StudentActor,
  id: string,
  status: AdminStudentStatus,
) {
  const db = createDb(env.DB);
  const [existing] = await db
    .select({ userId: studentProfile.userId, role: user.role })
    .from(studentProfile)
    .innerJoin(user, eq(studentProfile.userId, user.id))
    .where(eq(studentProfile.userId, id))
    .limit(1);
  if (!existing) {
    throw new AppError("STUDENT_NOT_FOUND", "Student was not found", 404);
  }
  if (status === "disabled") {
    assertCanDisableTargetUser(actor.userId, actor.role, id, existing.role);
  } else {
    assertCanEditTargetUser(actor.role, existing.role);
  }

  const isoNow = new Date().toISOString();
  const isDisabled = status === "disabled";
  const updateProfile = db
    .update(studentProfile)
    .set({ status, updatedAt: isoNow })
    .where(eq(studentProfile.userId, id));
  const updateUser = db
    .update(user)
    .set({
      banned: isDisabled,
      banReason: isDisabled ? "Student account disabled by admin" : null,
      updatedAt: new Date(isoNow),
    })
    .where(eq(user.id, id));
  if (isDisabled) {
    await db.batch([
      updateProfile,
      updateUser,
      db.delete(session).where(eq(session.userId, id)),
    ]);
  } else {
    await db.batch([updateProfile, updateUser]);
  }

  await recordAdminAction(env, {
    actorUserId: actor.userId,
    action: isDisabled ? "disable-student" : "enable-student",
    targetType: "student",
    targetId: id,
  });
  return getAdminStudent(env.DB, id);
}
