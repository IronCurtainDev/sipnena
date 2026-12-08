import type { StudentMeProfile, UpdateStudentMeRequest } from "@repo/contracts";
import { eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import { studentProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import {
  initialsFromName,
  normalizeSubjects,
  parseSubjectsJson,
} from "../admin/admin.guards";
import { nowIso } from "../courses/courses.guards";

function mapStudentMe(row: {
  id: string;
  name: string;
  grade: number;
  medium: string;
  subjectsJson: string;
  avatarInitials: string;
  nameLocked: boolean;
  createdAt: string;
  updatedAt: string;
}): StudentMeProfile {
  return {
    id: row.id,
    name: row.name,
    grade: row.grade as StudentMeProfile["grade"],
    medium: row.medium as StudentMeProfile["medium"],
    subjects: parseSubjectsJson(row.subjectsJson),
    avatarInitials: row.avatarInitials || initialsFromName(row.name),
    nameLocked: Boolean(row.nameLocked),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

const studentMeSelect = {
  id: user.id,
  name: user.name,
  grade: studentProfile.grade,
  medium: studentProfile.medium,
  subjectsJson: studentProfile.subjectsJson,
  avatarInitials: studentProfile.avatarInitials,
  nameLocked: studentProfile.nameLocked,
  createdAt: studentProfile.createdAt,
  updatedAt: studentProfile.updatedAt,
};

async function ensureStudentProfile(env: Bindings, userId: string) {
  const db = createDb(env.DB);
  const [existing] = await db
    .select({ userId: studentProfile.userId })
    .from(studentProfile)
    .where(eq(studentProfile.userId, userId))
    .limit(1);
  if (existing) return;

  const [account] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (!account) {
    throw new AppError("NOT_FOUND", "User not found", 404);
  }

  const now = nowIso();
  await db.insert(studentProfile).values({
    userId,
    grade: 10,
    medium: "en",
    subjectsJson: "[]",
    avatarInitials: initialsFromName(account.name),
    nameLocked: false,
    phone: null,
    notes: null,
    status: "active",
    createdAt: now,
    updatedAt: now,
  });
}

export async function getStudentMe(
  env: Bindings,
  userId: string,
): Promise<StudentMeProfile> {
  await ensureStudentProfile(env, userId);
  const [row] = await createDb(env.DB)
    .select(studentMeSelect)
    .from(studentProfile)
    .innerJoin(user, eq(studentProfile.userId, user.id))
    .where(eq(studentProfile.userId, userId))
    .limit(1);
  if (!row) {
    throw new AppError("STUDENT_NOT_FOUND", "Student profile not found", 404);
  }
  return mapStudentMe(row);
}

export async function updateStudentMe(
  env: Bindings,
  userId: string,
  input: UpdateStudentMeRequest,
): Promise<StudentMeProfile> {
  await ensureStudentProfile(env, userId);
  const db = createDb(env.DB);
  const [existing] = await db
    .select(studentMeSelect)
    .from(studentProfile)
    .innerJoin(user, eq(studentProfile.userId, user.id))
    .where(eq(studentProfile.userId, userId))
    .limit(1);
  if (!existing) {
    throw new AppError("STUDENT_NOT_FOUND", "Student profile not found", 404);
  }

  if (input.name !== undefined && existing.nameLocked) {
    throw new AppError(
      "NAME_LOCKED",
      "Your name is locked. Ask an admin to change it.",
      403,
    );
  }

  const nextName = input.name?.trim() ?? existing.name;
  const isoNow = nowIso();
  const userPatch: Partial<typeof user.$inferInsert> = {
    updatedAt: new Date(isoNow),
  };
  if (input.name !== undefined) userPatch.name = nextName;

  const profilePatch: Partial<typeof studentProfile.$inferInsert> = {
    updatedAt: isoNow,
  };
  if (input.name !== undefined) {
    profilePatch.nameLocked = true;
    if (input.avatarInitials === undefined) {
      profilePatch.avatarInitials = initialsFromName(nextName);
    }
  }
  if (input.grade !== undefined) profilePatch.grade = input.grade;
  if (input.medium !== undefined) profilePatch.medium = input.medium;
  if (input.subjects !== undefined) {
    profilePatch.subjectsJson = JSON.stringify(
      normalizeSubjects(input.subjects),
    );
  }
  if (input.avatarInitials !== undefined) {
    profilePatch.avatarInitials =
      input.avatarInitials.trim() || initialsFromName(nextName);
  }

  await db.batch([
    db.update(user).set(userPatch).where(eq(user.id, userId)),
    db
      .update(studentProfile)
      .set(profilePatch)
      .where(eq(studentProfile.userId, userId)),
  ]);
  return getStudentMe(env, userId);
}
