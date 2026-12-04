import { apiKey } from "@/lib/api/key";

export type AiyoWord = { text: string; count: number };

export type AiyoBoardRow = {
  userId: string;
  displayName: string;
  avatar?: string;
  score: number;
  rank: number;
  delta?: number;
};

export type LiveMessage =
  | {
      type: "lobby";
      quizTitle: string;
      joinCode: string;
      total?: number;
      players: Array<{ userId: string; displayName: string; avatar?: string }>;
    }
  | {
      type: "question";
      index: number;
      total: number;
      kind: "mcq" | "word_cloud";
      prompt: string;
      options: string[];
      opensAt: number;
      endsAt: number;
      serverNow: number;
      fasterAnswers?: boolean;
      submitted?: boolean;
      optionIndex?: number;
      word?: string;
      words?: string[];
      cloud?: AiyoWord[];
    }
  | {
      type: "results";
      index: number;
      total?: number;
      kind: "mcq" | "word_cloud";
      prompt: string;
      options: string[];
      counts: number[];
      correctIndex?: number;
      explanation?: string;
      words: AiyoWord[];
      youAnswered?: boolean;
      youCorrect?: boolean;
      youPoints?: number;
    }
  | { type: "word_cloud"; index: number; words: AiyoWord[] }
  | {
      type: "review";
      index: number;
      total: number;
      kind: "mcq" | "word_cloud";
      prompt: string;
      options: string[];
      counts: number[];
      correctIndex?: number;
      explanation?: string;
      words: AiyoWord[];
      answered: number;
      players: number;
      liveIndex: number;
      livePhase: "question" | "results" | "leaderboard";
      canPrev: boolean;
      canNext: boolean;
    }
  | { type: "answer_progress"; answered: number; players: number }
  | {
      type: "answer_ack";
      accepted: boolean;
      points?: number;
      correct?: boolean;
      word?: string;
    }
  | {
      type: "leaderboard";
      index?: number;
      total?: number;
      last?: boolean;
      leaderboard: AiyoBoardRow[];
    }
  | { type: "ended"; leaderboard: AiyoBoardRow[] };

export function openAiyoLiveSocket(
  joinCode: string,
  role: "host" | "player",
  onMessage: (message: LiveMessage) => void,
  onError?: (error: Event) => void,
  playerKey?: string,
  onClose?: (event: CloseEvent) => void,
) {
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  const url = new URL(
    `${protocol}://${window.location.host}/api/v1/aiyoquiz/live/${encodeURIComponent(joinCode)}`,
  );
  url.searchParams.set("role", role);
  if (playerKey) url.searchParams.set("playerKey", playerKey);
  url.searchParams.set("x-api-key", apiKey);

  const socket = new WebSocket(url);
  let ignoreError = false;
  socket.addEventListener("message", (event) => {
    try {
      onMessage(JSON.parse(String(event.data)) as LiveMessage);
    } catch {
      /* ignore malformed */
    }
  });
  if (onError) {
    socket.addEventListener("error", (event) => {
      if (!ignoreError) onError(event);
    });
  }
  if (onClose) {
    socket.addEventListener("close", (event) => {
      if (!ignoreError) onClose(event);
    });
  }
  return {
    socket,
    send: (payload: object) => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(payload));
      }
    },
    close() {
      ignoreError = true;
      socket.close();
    },
  };
}
