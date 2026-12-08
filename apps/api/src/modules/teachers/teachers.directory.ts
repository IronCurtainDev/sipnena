import type { PaginationRequest, TeacherDirectoryCard } from "@repo/contracts";
import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { teacherProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { course } from "../../db/schema/courses";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import { initialsFromName, parseSubjectsJson } from "../admin/admin.guards";

const publishedCourseCountSql = sql<number>`(
  SELECT COUNT(*)
  FROM ${course}
  WHERE ${course.ownerUserId} = ${teacherProfile.userId}
    AND ${course.status} = 'published'
    AND ${course.visibility} = 'public'
)`.mapWith(Number);

const directoryEligibleSql = sql`EXISTS (
  SELECT 1
  FROM ${course}
  WHERE ${course.ownerUserId} = ${teacherProfile.userId}
    AND ${course.status} = 'published'
    AND ${course.visibility} = 'public'
)`;

function mapDirectoryCard(row: {
  id: string;
  name: string;
  subjectsJson: string;
  bio: string | null;
  avatarInitials: string;
  avatarUrl: string | null;
  publishedCourseCount: number;
}): TeacherDirectoryCard {
  return {
    id: row.id,
    name: row.name,
    subjects: parseSubjectsJson(row.subjectsJson),
    bio: row.bio,
    avatarInitials: row.avatarInitials || initialsFromName(row.name),
    avatarUrl: row.avatarUrl,
    publishedCourseCount: row.publishedCourseCount,
  };
}

const directorySelect = {
  id: user.id,
  name: user.name,
  subjectsJson: teacherProfile.subjectsJson,
  bio: teacherProfile.bio,
  avatarInitials: teacherProfile.avatarInitials,
  avatarUrl: teacherProfile.avatarUrl,
  createdAt: teacherProfile.createdAt,
  publishedCourseCount: publishedCourseCountSql,
};

export async function listTeacherDirectory(
  env: Bindings,
  input: PaginationRequest & { search?: string },
) {
  const db = createDb(env.DB);
  const filters = [eq(teacherProfile.status, "active"), directoryEligibleSql];
  if (input.search?.trim()) {
    const pattern = `%${input.search.trim()}%`;
    filters.push(
      or(
        like(user.name, pattern),
        like(teacherProfile.subjectsJson, pattern),
        like(teacherProfile.bio, pattern),
      )!,
    );
  }

  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  if (cursor) {
    filters.push(
      sql`(${teacherProfile.createdAt}, ${teacherProfile.userId}) < (${cursor[0]}, ${cursor[1]})`,
    );
  }

  const rows = await db
    .select(directorySelect)
    .from(teacherProfile)
    .innerJoin(user, eq(teacherProfile.userId, user.id))
    .where(and(...filters))
    .orderBy(desc(teacherProfile.createdAt), desc(teacherProfile.userId))
    .limit(input.limit + 1);

  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapDirectoryCard),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.createdAt, last.id)
          : null,
    },
  };
}

export async function getTeacherDirectoryCard(
  env: Bindings,
  teacherId: string,
): Promise<TeacherDirectoryCard> {
  const [row] = await createDb(env.DB)
    .select(directorySelect)
    .from(teacherProfile)
    .innerJoin(user, eq(teacherProfile.userId, user.id))
    .where(
      and(
        eq(teacherProfile.userId, teacherId),
        eq(teacherProfile.status, "active"),
        directoryEligibleSql,
      ),
    )
    .limit(1);
  if (!row) {
    throw new AppError("TEACHER_NOT_FOUND", "Teacher not found", 404);
  }
  return mapDirectoryCard(row);
}
