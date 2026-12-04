import type { aiyoLiveQuestion } from "../db/schema/aiyoquiz";
import { replaceSessionQuestionReport } from "../modules/aiyoquiz/aiyoquiz.session-queries";
import { questionKind, type RoomState } from "./aiyo-quiz-scoring";

export function sessionReportRows(
  state: RoomState,
  sessionId: string,
): (typeof aiyoLiveQuestion.$inferInsert)[] {
  const rows: (typeof aiyoLiveQuestion.$inferInsert)[] = [];
  for (const [key, snapshot] of Object.entries(state.history)) {
    const index = Number(key);
    const question = state.questions[index];
    if (!question) continue;
    rows.push({
      id: crypto.randomUUID(),
      sessionId,
      questionIndex: index,
      kind: questionKind(question),
      prompt: question.prompt,
      optionsJson: JSON.stringify(question.options),
      correctIndex: question.correctIndex,
      explanation: question.explanation ?? null,
      answered: snapshot.answered,
      players: snapshot.players,
      countsJson: JSON.stringify(snapshot.counts),
      wordsJson: JSON.stringify(snapshot.words),
    });
  }
  return rows.sort((a, b) => a.questionIndex - b.questionIndex);
}

export async function persistSessionReport(d1: D1Database, state: RoomState) {
  if (!state.sessionId) return;
  await replaceSessionQuestionReport(
    d1,
    state.sessionId,
    sessionReportRows(state, state.sessionId),
  );
}
