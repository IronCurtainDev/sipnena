import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth.generated";

export const aiyoQuiz = sqliteTable(
  "aiyo_quiz",
  {
    id: text("id").primaryKey(),
    ownerUserId: text("owner_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    grade: integer("grade").notNull(),
    learnerGroup: text("learner_group").notNull().default("school"),
    subject: text("subject").notNull(),
    status: text("status").notNull(),
    joinCode: text("join_code").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("aiyo_quiz_join_code_uidx").on(table.joinCode),
    index("aiyo_quiz_owner_updated_id_idx").on(
      table.ownerUserId,
      table.updatedAt,
      table.id,
    ),
  ],
);

export const aiyoQuestion = sqliteTable(
  "aiyo_question",
  {
    id: text("id").primaryKey(),
    quizId: text("quiz_id")
      .notNull()
      .references(() => aiyoQuiz.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull(),
    kind: text("kind").notNull().default("mcq"),
    prompt: text("prompt").notNull(),
    optionsJson: text("options_json").notNull(),
    correctIndex: integer("correct_index").notNull(),
    explanation: text("explanation"),
    timeLimitSeconds: integer("time_limit_seconds").notNull().default(30),
    maxPoints: integer("max_points").notNull().default(100),
    minPoints: integer("min_points").notNull().default(50),
    fasterAnswers: integer("faster_answers", { mode: "boolean" })
      .notNull()
      .default(true),
  },
  (table) => [
    index("aiyo_question_quiz_sort_idx").on(table.quizId, table.sortOrder),
  ],
);

export const aiyoLiveSession = sqliteTable(
  "aiyo_live_session",
  {
    id: text("id").primaryKey(),
    quizId: text("quiz_id")
      .notNull()
      .references(() => aiyoQuiz.id, { onDelete: "restrict" }),
    hostUserId: text("host_user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    joinCode: text("join_code").notNull(),
    status: text("status").notNull(),
    startedAt: text("started_at"),
    endedAt: text("ended_at"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("aiyo_live_session_join_code_uidx").on(table.joinCode),
    index("aiyo_live_session_host_created_idx").on(
      table.hostUserId,
      table.createdAt,
    ),
  ],
);

export const aiyoLiveResult = sqliteTable(
  "aiyo_live_result",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => aiyoLiveSession.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    score: integer("score").notNull(),
    correctCount: integer("correct_count").notNull(),
    answerMsTotal: integer("answer_ms_total").notNull(),
  },
  (table) => [
    uniqueIndex("aiyo_live_result_session_user_uidx").on(
      table.sessionId,
      table.userId,
    ),
    index("aiyo_live_result_session_score_idx").on(
      table.sessionId,
      table.score,
    ),
  ],
);

/** Final podium for guest players. `player_key` is not a user id. */
export const aiyoLiveScore = sqliteTable(
  "aiyo_live_score",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => aiyoLiveSession.id, { onDelete: "cascade" }),
    playerKey: text("player_key").notNull(),
    displayName: text("display_name").notNull(),
    score: integer("score").notNull(),
    correctCount: integer("correct_count").notNull(),
    answerMsTotal: integer("answer_ms_total").notNull(),
  },
  (table) => [
    uniqueIndex("aiyo_live_score_session_player_uidx").on(
      table.sessionId,
      table.playerKey,
    ),
    index("aiyo_live_score_session_score_idx").on(table.sessionId, table.score),
  ],
);

/**
 * Per-question report snapshot. Prompt, options, and correct answer are copied
 * so editing or deleting the quiz later cannot rewrite past results.
 */
export const aiyoLiveQuestion = sqliteTable(
  "aiyo_live_question",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => aiyoLiveSession.id, { onDelete: "cascade" }),
    questionIndex: integer("question_index").notNull(),
    kind: text("kind").notNull(),
    prompt: text("prompt").notNull(),
    optionsJson: text("options_json").notNull(),
    correctIndex: integer("correct_index").notNull(),
    explanation: text("explanation"),
    answered: integer("answered").notNull(),
    players: integer("players").notNull(),
    countsJson: text("counts_json").notNull(),
    wordsJson: text("words_json").notNull(),
  },
  (table) => [
    uniqueIndex("aiyo_live_question_session_index_uidx").on(
      table.sessionId,
      table.questionIndex,
    ),
  ],
);
