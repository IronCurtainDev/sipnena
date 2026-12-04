import type { RoomPhase, RoomQuestion } from "./aiyo-quiz-scoring";

export type AiyoRoomInit = {
  sessionId: string;
  quizId: string;
  quizTitle: string;
  hostUserId: string;
  joinCode: string;
  questions: RoomQuestion[];
  questionSeconds?: number;
};

export type RoomSummary = {
  sessionId: string;
  phase: Exclude<RoomPhase, "ended">;
  playerCount: number;
  questionIndex: number;
  questionTotal: number;
};

export type IssuedPlayer =
  | { ok: true; playerKey: string; displayName: string }
  | { ok: false; reason: "not_ready" | "ended" | "full" | "name" };

export type ClientRole = "host" | "player";

export type SocketCommand = {
  type?: string;
  index?: number;
  optionIndex?: number;
  text?: string;
};

export function parseSocketCommand(raw: string): SocketCommand | null {
  try {
    return JSON.parse(raw) as SocketCommand;
  } catch {
    return null;
  }
}

export function sendSocket(socket: WebSocket, payload: unknown) {
  try {
    socket.send(JSON.stringify(payload));
  } catch {
    /* closed */
  }
}
