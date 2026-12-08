import type {
  CreateCourseAnnouncementRequest,
  CreateCourseLiveSessionRequest,
  PaginationRequest,
  UpdateCourseLiveSessionRequest,
} from "@repo/contracts";
import { and, desc, eq, sql } from "drizzle-orm";
import { createDb } from "../../db/client";
import {
  courseAnnouncement,
  courseLiveSession,
} from "../../db/schema/courses-ops";
import { decodeCursor, encodePageCursor } from "../../lib/cursor";
import { AppError } from "../../lib/errors";
import type { Bindings } from "../../types/bindings";
import {
  nowIso,
  requireActiveTeacher,
  requireOwnedCourse,
} from "./courses.guards";

export {
  createDoubt,
  listDoubts,
  listDoubtsForStudent,
  replyDoubt,
  upvoteDoubt,
} from "./courses.doubts";
export { listAnnouncementsForStudent } from "./courses.announcements-student";
export { listLiveSessionsForStudent } from "./courses.live-sessions-student";

function mapAnnouncement(row: typeof courseAnnouncement.$inferSelect) {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    classId: row.classId,
    courseId: row.courseId,
    message: row.message,
    createdAt: row.createdAt,
  };
}

function mapLiveSession(row: typeof courseLiveSession.$inferSelect) {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    courseId: row.courseId,
    title: row.title,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    meetingUrl: row.meetingUrl,
    notes: row.notes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function requireOwnedLiveSession(
  env: Bindings,
  ownerUserId: string,
  sessionId: string,
) {
  const [row] = await createDb(env.DB)
    .select()
    .from(courseLiveSession)
    .where(eq(courseLiveSession.id, sessionId))
    .limit(1);
  if (!row) {
    throw new AppError(
      "COURSE_LIVE_SESSION_NOT_FOUND",
      "Live session not found",
      404,
    );
  }
  if (row.ownerUserId !== ownerUserId) {
    throw new AppError("FORBIDDEN", "You do not own this live session", 403);
  }
  return row;
}

export async function createAnnouncement(
  env: Bindings,
  ownerUserId: string,
  input: CreateCourseAnnouncementRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  if (input.courseId) {
    await requireOwnedCourse(env, ownerUserId, input.courseId);
  }
  const now = nowIso();
  const id = crypto.randomUUID();
  const db = createDb(env.DB);
  await db.insert(courseAnnouncement).values({
    id,
    ownerUserId,
    classId: input.classId ?? null,
    courseId: input.courseId ?? null,
    message: input.message.trim(),
    createdAt: now,
  });
  const [row] = await db
    .select()
    .from(courseAnnouncement)
    .where(eq(courseAnnouncement.id, id))
    .limit(1);
  return mapAnnouncement(row!);
}

export async function listAnnouncements(
  env: Bindings,
  ownerUserId: string,
  input: PaginationRequest & { courseId?: string },
) {
  await requireActiveTeacher(env, ownerUserId);
  if (input.courseId) {
    await requireOwnedCourse(env, ownerUserId, input.courseId);
  }
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseAnnouncement.createdAt}, ${courseAnnouncement.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const filters = [eq(courseAnnouncement.ownerUserId, ownerUserId), pageFilter];
  if (input.courseId) {
    filters.push(eq(courseAnnouncement.courseId, input.courseId));
  }
  const rows = await createDb(env.DB)
    .select()
    .from(courseAnnouncement)
    .where(and(...filters.filter(Boolean)))
    .orderBy(desc(courseAnnouncement.createdAt), desc(courseAnnouncement.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapAnnouncement),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.createdAt, last.id)
          : null,
    },
  };
}

export async function createLiveSession(
  env: Bindings,
  ownerUserId: string,
  input: CreateCourseLiveSessionRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  if (input.courseId) {
    await requireOwnedCourse(env, ownerUserId, input.courseId);
  }
  const now = nowIso();
  const id = crypto.randomUUID();
  const db = createDb(env.DB);
  await db.insert(courseLiveSession).values({
    id,
    ownerUserId,
    courseId: input.courseId ?? null,
    title: input.title.trim(),
    startsAt: input.startsAt,
    endsAt: input.endsAt ?? null,
    meetingUrl: input.meetingUrl ?? null,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  });
  const [row] = await db
    .select()
    .from(courseLiveSession)
    .where(eq(courseLiveSession.id, id))
    .limit(1);
  return mapLiveSession(row!);
}

export async function listLiveSessions(
  env: Bindings,
  ownerUserId: string,
  input: PaginationRequest & { courseId?: string },
) {
  await requireActiveTeacher(env, ownerUserId);
  if (input.courseId) {
    await requireOwnedCourse(env, ownerUserId, input.courseId);
  }
  const cursor = input.cursor ? decodeCursor(input.cursor) : null;
  const pageFilter = cursor
    ? sql`(${courseLiveSession.startsAt}, ${courseLiveSession.id}) < (${cursor[0]}, ${cursor[1]})`
    : undefined;
  const filters = [eq(courseLiveSession.ownerUserId, ownerUserId), pageFilter];
  if (input.courseId) {
    filters.push(eq(courseLiveSession.courseId, input.courseId));
  }
  const rows = await createDb(env.DB)
    .select()
    .from(courseLiveSession)
    .where(and(...filters.filter(Boolean)))
    .orderBy(desc(courseLiveSession.startsAt), desc(courseLiveSession.id))
    .limit(input.limit + 1);
  const page = rows.slice(0, input.limit);
  const last = page.at(-1);
  return {
    data: page.map(mapLiveSession),
    meta: {
      nextCursor:
        rows.length > input.limit && last
          ? encodePageCursor(last.startsAt, last.id)
          : null,
    },
  };
}

export async function updateLiveSession(
  env: Bindings,
  ownerUserId: string,
  sessionId: string,
  input: UpdateCourseLiveSessionRequest,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedLiveSession(env, ownerUserId, sessionId);
  if (input.courseId) {
    await requireOwnedCourse(env, ownerUserId, input.courseId);
  }
  const db = createDb(env.DB);
  const patch: Record<string, unknown> = { updatedAt: nowIso() };
  for (const key of [
    "title",
    "startsAt",
    "endsAt",
    "courseId",
    "meetingUrl",
    "notes",
  ] as const) {
    if (input[key] !== undefined) patch[key] = input[key];
  }
  await db
    .update(courseLiveSession)
    .set(patch)
    .where(eq(courseLiveSession.id, sessionId));
  const [row] = await db
    .select()
    .from(courseLiveSession)
    .where(eq(courseLiveSession.id, sessionId))
    .limit(1);
  return mapLiveSession(row!);
}

export async function deleteLiveSession(
  env: Bindings,
  ownerUserId: string,
  sessionId: string,
) {
  await requireActiveTeacher(env, ownerUserId);
  await requireOwnedLiveSession(env, ownerUserId, sessionId);
  await createDb(env.DB)
    .delete(courseLiveSession)
    .where(eq(courseLiveSession.id, sessionId));
}
