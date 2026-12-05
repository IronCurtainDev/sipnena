import type {
  AdminTeacherStatus,
  CreateAdminTeacherRequest,
  UpdateAdminTeacherRequest,
} from "@repo/contracts";
import { eq, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { teacherProfile } from "../../db/schema/admin-ops";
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
  normalizeSubjects,
} from "./admin.guards";
import { getAdminTeacher } from "./admin.teachers.queries";

type TeacherActor = { userId: string; role: unknown };

export async function createAdminTeacher(
  env: Bindings,
  actor: TeacherActor,
  input: CreateAdminTeacherRequest,
) {
  const db = createDb(env.DB);
  const email = normalizeEmail(input.email);
  const name = input.name.trim();
  const subjects = normalizeSubjects(input.subjects);
  const initials = input.avatarInitials?.trim() || initialsFromName(name);
  const avatarUrl = input.avatarUrl?.trim() || null;
  const bio = input.bio?.trim() || null;
  const phone = input.phone?.trim() || null;
  const isoNow = new Date().toISOString();
  const nowDate = new Date(isoNow);

  const [existing] = await db
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(sql`lower(${user.email}) = ${email}`)
    .limit(1);

  let teacherId: string;
  if (existing) {
    assertCanEditTargetUser(actor.role, existing.role);
    const [existingProfile] = await db
      .select({ userId: teacherProfile.userId })
      .from(teacherProfile)
      .where(eq(teacherProfile.userId, existing.id))
      .limit(1);
    if (existingProfile) {
      throw new AppError(
        "TEACHER_ALREADY_EXISTS",
        "A teacher with this email already exists",
        409,
      );
    }
    teacherId = existing.id;
    await db.batch([
      db
        .update(user)
        .set({
          name,
          emailVerified: true,
          role: mergeRoleList(existing.role, ["teacher"]),
          updatedAt: nowDate,
        })
        .where(eq(user.id, teacherId)),
      db.insert(teacherProfile).values({
        userId: teacherId,
        subjectsJson: JSON.stringify(subjects),
        bio,
        phone,
        avatarInitials: initials,
        avatarUrl,
        status: "active",
        createdAt: isoNow,
        updatedAt: isoNow,
      }),
    ]);
  } else {
    teacherId = crypto.randomUUID();
    await db.batch([
      db.insert(user).values({
        id: teacherId,
        name,
        email,
        emailVerified: true,
        role: "teacher,user",
        banned: false,
        createdAt: nowDate,
        updatedAt: nowDate,
      }),
      db.insert(teacherProfile).values({
        userId: teacherId,
        subjectsJson: JSON.stringify(subjects),
        bio,
        phone,
        avatarInitials: initials,
        avatarUrl,
        status: "active",
        createdAt: isoNow,
        updatedAt: isoNow,
      }),
    ]);
  }

  await recordAdminAction(env, {
    actorUserId: actor.userId,
    action: "create-teacher",
    targetType: "teacher",
    targetId: teacherId,
  });
  return getAdminTeacher(env.DB, teacherId);
}

export async function updateAdminTeacher(
  env: Bindings,
  actor: TeacherActor,
  id: string,
  input: UpdateAdminTeacherRequest,
) {
  const db = createDb(env.DB);
  const [existing] = await db
    .select({
      userId: teacherProfile.userId,
      role: user.role,
      name: user.name,
      email: user.email,
    })
    .from(teacherProfile)
    .innerJoin(user, eq(teacherProfile.userId, user.id))
    .where(eq(teacherProfile.userId, id))
    .limit(1);
  if (!existing) {
    throw new AppError("TEACHER_NOT_FOUND", "Teacher was not found", 404);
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

  const profilePatch: Partial<typeof teacherProfile.$inferInsert> = {
    updatedAt: isoNow,
  };
  if (input.subjects !== undefined) {
    profilePatch.subjectsJson = JSON.stringify(
      normalizeSubjects(input.subjects),
    );
  }
  if (input.bio !== undefined) profilePatch.bio = input.bio?.trim() || null;
  if (input.phone !== undefined) {
    profilePatch.phone = input.phone?.trim() || null;
  }
  if (input.avatarInitials !== undefined) {
    profilePatch.avatarInitials =
      input.avatarInitials.trim() || initialsFromName(nextName);
  }
  if (input.avatarUrl !== undefined) {
    profilePatch.avatarUrl = input.avatarUrl?.trim() || null;
  }

  await db.batch([
    db.update(user).set(userPatch).where(eq(user.id, id)),
    db
      .update(teacherProfile)
      .set(profilePatch)
      .where(eq(teacherProfile.userId, id)),
  ]);
  await recordAdminAction(env, {
    actorUserId: actor.userId,
    action: "update-teacher",
    targetType: "teacher",
    targetId: id,
  });
  return getAdminTeacher(env.DB, id);
}

export async function setAdminTeacherStatus(
  env: Bindings,
  actor: TeacherActor,
  id: string,
  status: AdminTeacherStatus,
) {
  const db = createDb(env.DB);
  const [existing] = await db
    .select({ userId: teacherProfile.userId, role: user.role })
    .from(teacherProfile)
    .innerJoin(user, eq(teacherProfile.userId, user.id))
    .where(eq(teacherProfile.userId, id))
    .limit(1);
  if (!existing) {
    throw new AppError("TEACHER_NOT_FOUND", "Teacher was not found", 404);
  }
  if (status === "disabled") {
    assertCanDisableTargetUser(actor.userId, actor.role, id, existing.role);
  } else {
    assertCanEditTargetUser(actor.role, existing.role);
  }

  const isoNow = new Date().toISOString();
  const isDisabled = status === "disabled";
  const updateProfile = db
    .update(teacherProfile)
    .set({ status, updatedAt: isoNow })
    .where(eq(teacherProfile.userId, id));
  const updateUser = db
    .update(user)
    .set({
      banned: isDisabled,
      banReason: isDisabled ? "Teacher account disabled by admin" : null,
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
    action: isDisabled ? "disable-teacher" : "enable-teacher",
    targetType: "teacher",
    targetId: id,
  });
  return getAdminTeacher(env.DB, id);
}
