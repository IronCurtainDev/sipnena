import { and, eq } from "drizzle-orm";
import { createDb } from "../../db/client";
import { courseEnrollment } from "../../db/schema/courses-ops";
import { nowIso } from "./courses.guards";

type EnrollmentRow = typeof courseEnrollment.$inferSelect;

export function mapEnrollment(row: EnrollmentRow) {
  return {
    id: row.id,
    courseId: row.courseId,
    studentUserId: row.studentUserId,
    classId: row.classId,
    source: row.source as
      "class-assignment" | "teacher-grant" | "purchase" | "free",
    enrolledAt: row.enrolledAt,
  };
}

export async function findEnrollment(
  db: ReturnType<typeof createDb>,
  courseId: string,
  studentUserId: string,
) {
  const [row] = await db
    .select()
    .from(courseEnrollment)
    .where(
      and(
        eq(courseEnrollment.courseId, courseId),
        eq(courseEnrollment.studentUserId, studentUserId),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function ensureEnrollment(
  db: ReturnType<typeof createDb>,
  input: {
    courseId: string;
    studentUserId: string;
    source: EnrollmentRow["source"];
    classId?: string | null;
  },
) {
  const existing = await findEnrollment(
    db,
    input.courseId,
    input.studentUserId,
  );
  if (existing) return mapEnrollment(existing);
  const now = nowIso();
  const id = crypto.randomUUID();
  await db.insert(courseEnrollment).values({
    id,
    courseId: input.courseId,
    studentUserId: input.studentUserId,
    classId: input.classId ?? null,
    source: input.source,
    enrolledAt: now,
  });
  const [row] = await db
    .select()
    .from(courseEnrollment)
    .where(eq(courseEnrollment.id, id))
    .limit(1);
  return mapEnrollment(row!);
}
