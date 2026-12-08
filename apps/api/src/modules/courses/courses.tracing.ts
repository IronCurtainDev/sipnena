import type {
  LearningActivityEvent,
  LearningEventType,
  TrackedQuizAttempt,
} from "@repo/contracts";
import { and, desc, eq, gte } from "drizzle-orm";
import type { createDb } from "../../db/client";
import { courseLearningEvent } from "../../db/schema/courses-tracing";
import { nowIso } from "./courses.guards";

type Db = ReturnType<typeof createDb>;
type EventRow = typeof courseLearningEvent.$inferSelect;
type ParsedAttemptResult = TrackedQuizAttempt["results"][number];

export function formatDurationSummary(sec: number): string {
  const safe = Math.max(0, Math.round(sec));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  if (mins < 60) return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMin = mins % 60;
  return remMin > 0 ? `${hrs}h ${remMin}m` : `${hrs}h`;
}

export async function recordLearningEvent(
  db: Db,
  input: {
    studentUserId: string;
    courseId: string;
    lessonId?: string | null;
    eventType: LearningEventType;
    summary: string;
    metadata?: Record<string, unknown>;
    dedupeWindowMs?: number;
  },
) {
  const now = nowIso();
  if (input.dedupeWindowMs && input.lessonId) {
    const cutoff = new Date(Date.now() - input.dedupeWindowMs).toISOString();
    const [recent] = await db
      .select({ id: courseLearningEvent.id })
      .from(courseLearningEvent)
      .where(
        and(
          eq(courseLearningEvent.studentUserId, input.studentUserId),
          eq(courseLearningEvent.lessonId, input.lessonId),
          eq(courseLearningEvent.eventType, input.eventType),
          gte(courseLearningEvent.createdAt, cutoff),
        ),
      )
      .orderBy(desc(courseLearningEvent.createdAt))
      .limit(1);
    if (recent) return;
  }
  await db.insert(courseLearningEvent).values({
    id: crypto.randomUUID(),
    studentUserId: input.studentUserId,
    courseId: input.courseId,
    lessonId: input.lessonId ?? null,
    eventType: input.eventType,
    summary: input.summary.slice(0, 300),
    metadataJson: JSON.stringify(input.metadata ?? {}),
    createdAt: now,
  });
}

export function mapActivityEvent(
  row: EventRow,
  courseTitleById: Map<string, string>,
  lessonTitleById: Map<string, string>,
): LearningActivityEvent {
  let metadata: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(row.metadataJson);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      metadata = parsed as Record<string, unknown>;
    }
  } catch {
    metadata = {};
  }
  return {
    id: row.id,
    courseId: row.courseId,
    courseTitle: courseTitleById.get(row.courseId) ?? "Course",
    lessonId: row.lessonId,
    lessonTitle: row.lessonId
      ? (lessonTitleById.get(row.lessonId) ?? null)
      : null,
    eventType: row.eventType as LearningEventType,
    summary: row.summary,
    metadata,
    createdAt: row.createdAt,
  };
}

function parseAttemptResults(raw: unknown): ParsedAttemptResult[] {
  if (!Array.isArray(raw)) return [];
  const list: ParsedAttemptResult[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.questionId === "string" &&
      typeof obj.selected === "number" &&
      typeof obj.correctIndex === "number" &&
      typeof obj.isCorrect === "boolean" &&
      typeof obj.prompt === "string" &&
      Array.isArray(obj.options)
    ) {
      const options = obj.options.filter(
        (opt): opt is string => typeof opt === "string",
      );
      if (options.length === 0) continue;
      list.push({
        questionId: obj.questionId,
        selected: obj.selected,
        correctIndex: obj.correctIndex,
        isCorrect: obj.isCorrect,
        prompt: obj.prompt,
        options,
        explanation: typeof obj.explanation === "string" ? obj.explanation : "",
      });
    }
  }
  return list;
}

export function parseQuizAttemptsJson(rawJson: string): Array<{
  quizId: string;
  score: number;
  total: number;
  at: string;
  results: ParsedAttemptResult[];
}> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const attempts: Array<{
    quizId: string;
    score: number;
    total: number;
    at: string;
    results: ParsedAttemptResult[];
  }> = [];
  for (const raw of parsed) {
    if (!raw || typeof raw !== "object") continue;
    const obj = raw as Record<string, unknown>;
    const score = typeof obj.score === "number" ? obj.score : null;
    if (score === null) continue;
    const total =
      typeof obj.total === "number" ? obj.total : Math.max(score, 1);
    const quizId = typeof obj.quizId === "string" ? obj.quizId : "";
    const at = typeof obj.at === "string" ? obj.at : "";
    attempts.push({
      quizId,
      score: Math.max(0, Math.round(score)),
      total: Math.max(0, Math.round(total)),
      at,
      results: parseAttemptResults(obj.results),
    });
  }
  return attempts;
}
