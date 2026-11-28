import type { RoomQuestion } from "./aiyo-quiz-scoring";

export type AiyoRoomInit = {
  sessionId: string;
  quizId: string;
  quizTitle: string;
  hostUserId: string;
  joinCode: string;
  questions: RoomQuestion[];
  questionSeconds?: number;
};

export type IssuedPlayer =
  | { ok: true; playerKey: string; displayName: string }
  | { ok: false; reason: "not_ready" | "ended" | "full" | "name" };

export type ClientRole = "host" | "player";

export function sendSocket(socket: WebSocket, payload: unknown) {
  try {
    socket.send(JSON.stringify(payload));
  } catch {
    /* closed */
  }
}
