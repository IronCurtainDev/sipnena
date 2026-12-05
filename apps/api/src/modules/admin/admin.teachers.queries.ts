import type {
  AdminTeacher,
  AdminTeachersListQuery,
  AdminTeachersSummary,
} from "@repo/contracts";
import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import { teacherProfile } from "../../db/schema/admin-ops";
import { user } from "../../db/schema/auth.generated";
import { decodeCursor, encodeCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import { initialsFromName, parseSubjectsJson } from "./admin.guards";

type TeacherJoinedRow = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  subjectsJson: string;
  bio: string | null;
  phone: string | null;
  avatarInitials: string;
  avatarUrl: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

const teacherSelect = {
  id: user.id,
  name: user.name,
  email: user.email,
  emailVerified: user.emailVerified,
  subjectsJson: teacherProfile.subjectsJson,
  bio: teacherProfile.bio,
  phone: teacherProfile.phone,
  avatarInitials: teacherProfile.avatarInitials,
  avatarUrl: teacherProfile.avatarUrl,
  status: teacherProfile.status,
  createdAt: teacherProfile.createdAt,
  updatedAt: teacherProfile.updatedAt,
};

function toTeacher(row: TeacherJoinedRow): AdminTeacher {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    emailVerified: row.emailVerified,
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

export async function teacherSummary(
  d1: D1Database,
): Promise<AdminTeachersSummary> {
  const rows = await createDb(d1)
    .select({
      status: teacherProfile.status,
      subjectsJson: teacherProfile.subjectsJson,
    })
    .from(teacherProfile);
  let active = 0;
  let disabled = 0;
  const subjectSet = new Set<string>();
  for (const row of rows) {
    if (row.status === "disabled") disabled++;
    else active++;
    for (const subject of parseSubjectsJson(row.subjectsJson)) {
      subjectSet.add(subject.toLowerCase());
    }
  }
  return {
    total: rows.length,
    active,
    disabled,
    subjectsCount: subjectSet.size,
  };
}

export async function listAdminTeachers(
  d1: D1Database,
  input: AdminTeachersListQuery,
) {
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const filters = [];
  if (input.status !== "all") {
    filters.push(eq(teacherProfile.status, input.status));
  }
  if (input.search) {
    const pattern = `%${input.search}%`;
    filters.push(
      or(
        like(user.name, pattern),
        like(user.email, pattern),
        like(teacherProfile.subjectsJson, pattern),
      ),
    );
  }
  if (cursor) {
    filters.push(
      sql`(${teacherProfile.createdAt}, ${teacherProfile.userId}) < (${cursor[0]}, ${cursor[1]})`,
    );
  }

  const [rows, summary] = await Promise.all([
    createDb(d1)
      .select(teacherSelect)
      .from(teacherProfile)
      .innerJoin(user, eq(teacherProfile.userId, user.id))
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(teacherProfile.createdAt), desc(teacherProfile.userId))
      .limit(input.limit + 1),
    teacherSummary(d1),
  ]);

  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(toTeacher),
    meta: {
      nextCursor: rows.length > input.limit && last ? encodeCursor(last) : null,
    },
    summary,
  };
}

export async function getAdminTeacher(d1: D1Database, id: string) {
  const [row] = await createDb(d1)
    .select(teacherSelect)
    .from(teacherProfile)
    .innerJoin(user, eq(teacherProfile.userId, user.id))
    .where(eq(teacherProfile.userId, id))
    .limit(1);
  if (!row) {
    throw new AppError("TEACHER_NOT_FOUND", "Teacher was not found", 404);
  }
  return toTeacher(row);
}
