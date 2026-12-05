import type { TeacherMeProfile, UpdateTeacherMeRequest } from "@repo/contracts";
import { eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import { teacherProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import {
  initialsFromName,
  normalizeSubjects,
  parseSubjectsJson,
} from "../admin/admin.guards";
import { requireActiveTeacher } from "../courses/courses.guards";

function mapTeacherMe(row: {
  id: string;
  name: string;
  email: string;
  subjectsJson: string;
  bio: string | null;
  phone: string | null;
  avatarInitials: string;
  avatarUrl: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}): TeacherMeProfile {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subjects: parseSubjectsJson(row.subjectsJson),
    bio: row.bio,
    phone: row.phone,
    avatarInitials: row.avatarInitials || initialsFromName(row.name),
    avatarUrl: row.avatarUrl,
    status: row.status === "disabled" ? "disabled" : "active",
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

const teacherMeSelect = {
  id: user.id,
  name: user.name,
  email: user.email,
  subjectsJson: teacherProfile.subjectsJson,
  bio: teacherProfile.bio,
  phone: teacherProfile.phone,
  avatarInitials: teacherProfile.avatarInitials,
  avatarUrl: teacherProfile.avatarUrl,
  status: teacherProfile.status,
  createdAt: teacherProfile.createdAt,
  updatedAt: teacherProfile.updatedAt,
};

export async function getTeacherMe(
  env: Bindings,
  userId: string,
): Promise<TeacherMeProfile> {
  const [row] = await createDb(env.DB)
    .select(teacherMeSelect)
    .from(teacherProfile)
    .innerJoin(user, eq(teacherProfile.userId, user.id))
    .where(eq(teacherProfile.userId, userId))
    .limit(1);
  if (!row) {
    throw new AppError(
      "TEACHER_PROFILE_NOT_FOUND",
      "Teacher profile not found",
      404,
    );
  }
  return mapTeacherMe(row);
}

export async function updateTeacherMe(
  env: Bindings,
  userId: string,
  input: UpdateTeacherMeRequest,
): Promise<TeacherMeProfile> {
  await requireActiveTeacher(env, userId);
  const db = createDb(env.DB);
  const [existing] = await db
    .select(teacherMeSelect)
    .from(teacherProfile)
    .innerJoin(user, eq(teacherProfile.userId, user.id))
    .where(eq(teacherProfile.userId, userId))
    .limit(1);
  if (!existing) {
    throw new AppError(
      "TEACHER_PROFILE_NOT_FOUND",
      "Teacher profile not found",
      404,
    );
  }
  const nextName = input.name?.trim() ?? existing.name;
  const isoNow = new Date().toISOString();
  const userPatch: Partial<typeof user.$inferInsert> = {
    updatedAt: new Date(isoNow),
  };
  if (input.name !== undefined) userPatch.name = nextName;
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
    db.update(user).set(userPatch).where(eq(user.id, userId)),
    db
      .update(teacherProfile)
      .set(profilePatch)
      .where(eq(teacherProfile.userId, userId)),
  ]);
  return getTeacherMe(env, userId);
}
