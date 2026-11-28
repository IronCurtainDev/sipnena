import { DurableObject } from "cloudflare:workers";
import type { Bindings } from "../types/bindings";
import {
  replaceSessionScores,
  updateSessionStatus,
} from "../modules/aiyoquiz/aiyoquiz.session-queries";
import {
  endedPayload,
  leaderboardPayload,
  lobbyPayload,
  questionPayload,
  resultsPayload,
  snapshotFor,
} from "./aiyo-quiz-payloads";
import { applyMcqAnswer, applyWordAnswer } from "./aiyo-quiz-room-answers";
import { nextAiyoName, takenAiyoNames } from "./aiyo-quiz-names";
import { claimIssuedPlayer, parkLobbyPlayer } from "./aiyo-quiz-room-players";
import {
  AUTO_LEADERBOARD_MS,
  MAX_AIYO_PLAYERS,
  cleanAvatar,
  cleanDisplayName,
  emptyRoomState,
  hostEffect,
  playerSlots,
  podiumRows,
  questionLimitSeconds,
  shouldScheduleAutoLeaderboard,
  withQuestionKinds,
  type RoomState,
} from "./aiyo-quiz-scoring";
import {
  sendSocket,
  type AiyoRoomInit,
  type ClientRole,
  type IssuedPlayer,
} from "./aiyo-quiz-room-types";

export type { AiyoRoomInit, IssuedPlayer } from "./aiyo-quiz-room-types";

export class AiyoQuizRoom extends DurableObject<Bindings> {
  #state: RoomState = emptyRoomState();

  constructor(ctx: DurableObjectState, env: Bindings) {
    super(ctx, env);
    void this.ctx.blockConcurrencyWhile(async () => {
      const stored = await this.ctx.storage.get<RoomState>("room");
      if (!stored) return;
      this.#state = {
        ...emptyRoomState(),
        ...stored,
        issued: stored.issued ?? {},
        questions: withQuestionKinds(stored.questions ?? []),
      };
    });
  }

  async initialize(input: AiyoRoomInit) {
    this.#state = {
      ...emptyRoomState(),
      sessionId: input.sessionId,
      quizId: input.quizId,
      quizTitle: input.quizTitle,
      hostUserId: input.hostUserId,
      joinCode: input.joinCode,
      questions: withQuestionKinds(input.questions),
      questionSeconds: input.questionSeconds ?? 25,
      phase: "lobby",
    };
    await this.#persist();
    this.#broadcast(lobbyPayload(this.#state));
  }

  async issuePlayer(input: {
    displayName?: string;
    avatar?: string;
  }): Promise<IssuedPlayer> {
    if (!this.#state.sessionId) return { ok: false, reason: "not_ready" };
    if (this.#state.phase === "ended") return { ok: false, reason: "ended" };
    const displayName = cleanDisplayName(
      nextAiyoName(
        takenAiyoNames(this.#state.issued, this.#state.players),
        input.displayName,
      ),
    );
    if (!displayName) return { ok: false, reason: "name" };
    if (playerSlots(this.#state) >= MAX_AIYO_PLAYERS) {
      return { ok: false, reason: "full" };
    }
    const playerKey = crypto.randomUUID();
    this.#state.issued[playerKey] = {
      displayName,
      avatar: cleanAvatar(input.avatar),
    };
    await this.#persist();
    return { ok: true, playerKey, displayName };
  }

  override async fetch(request: Request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return Response.json({ error: "Expected WebSocket" }, { status: 426 });
    }
    if (!this.#state.sessionId) {
      return Response.json({ error: "Room not ready" }, { status: 409 });
    }
    const role = (request.headers.get("X-Aiyo-Role") ?? "") as ClientRole;
    const userId =
      role === "host"
        ? (request.headers.get("X-Aiyo-User-Id") ?? "")
        : (request.headers.get("X-Aiyo-Player-Key") ?? "");
    if (!userId || (role !== "host" && role !== "player")) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (role === "host" && userId !== this.#state.hostUserId) {
      return Response.json({ error: "Not the host" }, { status: 403 });
    }
    if (this.#state.phase === "ended") {
      return Response.json({ error: "Session ended" }, { status: 409 });
    }
    if (role === "player" && !(await this.#admitPlayer(userId))) {
      return Response.json({ error: "Unknown player" }, { status: 401 });
    }

    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [role, userId]);
    pair[1].send(JSON.stringify(snapshotFor(this.#state, userId)));
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  override async webSocketMessage(
    ws: WebSocket,
    message: string | ArrayBuffer,
  ) {
    if (typeof message !== "string") return;
    const tags = this.ctx.getTags(ws);
    const role = tags[0] as ClientRole | undefined;
    const userId = tags[1];
    if (!role || !userId) return;
    let parsed: { type?: string; optionIndex?: number; text?: string };
    try {
      parsed = JSON.parse(message) as typeof parsed;
    } catch {
      return;
    }
    if (role === "host") await this.#handleHost(parsed.type ?? "");
    else if (parsed.type === "answer") {
      await this.#handleMcq(userId, Number(parsed.optionIndex));
    } else if (parsed.type === "word") {
      await this.#handleWord(userId, String(parsed.text ?? ""));
    }
  }

  override async webSocketClose(ws: WebSocket) {
    const tags = this.ctx.getTags(ws);
    const userId = tags[1];
    if (tags[0] !== "player" || !userId || this.#state.phase !== "lobby")
      return;
    if (!parkLobbyPlayer(this.#state, userId)) return;
    await this.#persist();
    this.#broadcast(lobbyPayload(this.#state));
  }

  override async alarm() {
    if (this.#state.phase === "question") await this.#showResults();
    else if (shouldScheduleAutoLeaderboard(this.#state)) {
      await this.#showLeaderboard();
    }
  }

  async #admitPlayer(userId: string) {
    const claim = claimIssuedPlayer(this.#state, userId);
    if (claim === "rejected") return false;
    if (claim === "joined") {
      await this.#persist();
      if (this.#state.phase === "lobby")
        this.#broadcast(lobbyPayload(this.#state));
      else this.#broadcastProgress();
    }
    return true;
  }

  async #handleHost(type: string) {
    const effect = hostEffect(this.#state, type);
    if (effect.type === "question") await this.#startQuestion(effect.index);
    else if (effect.type === "results") await this.#showResults();
    else if (effect.type === "leaderboard") await this.#showLeaderboard();
    else if (effect.type === "end") await this.#end();
  }

  async #startQuestion(index: number) {
    if (index < 0 || index >= this.#state.questions.length) {
      await this.#end();
      return;
    }
    this.#state.phase = "question";
    this.#state.questionIndex = index;
    this.#state.questionStartedAt = Date.now();
    this.#state.questionSeconds = questionLimitSeconds(
      this.#state.questions[index],
    );
    this.#state.answers = {};
    for (const player of Object.values(this.#state.players)) {
      player.lastPoints = 0;
    }
    await this.ctx.storage.setAlarm(
      this.#state.questionStartedAt + this.#state.questionSeconds * 1000,
    );
    await this.#persist();
    if (index === 0 && this.#state.sessionId) {
      await updateSessionStatus(this.env.DB, this.#state.sessionId, {
        status: "live",
        startedAt: new Date().toISOString(),
      });
    }
    const payload = questionPayload(this.#state);
    if (payload) this.#broadcast(payload);
  }

  async #showResults() {
    if (this.#state.phase !== "question") return;
    await this.ctx.storage.deleteAlarm();
    this.#state.phase = "results";
    await this.#persist();
    const payload = resultsPayload(this.#state);
    if (payload) this.#broadcast(payload);
    if (shouldScheduleAutoLeaderboard(this.#state)) {
      await this.ctx.storage.setAlarm(Date.now() + AUTO_LEADERBOARD_MS);
    }
  }

  async #showLeaderboard() {
    if (hostEffect(this.#state, "show_leaderboard").type !== "leaderboard")
      return;
    await this.ctx.storage.deleteAlarm();
    this.#state.phase = "leaderboard";
    await this.#persist();
    this.#broadcast(leaderboardPayload(this.#state));
  }

  async #handleMcq(userId: string, optionIndex: number) {
    const ack = applyMcqAnswer(this.#state, userId, optionIndex, Date.now());
    if (!ack) return;
    await this.#persist();
    this.#ack(userId, ack);
    this.#broadcastProgress();
  }

  async #handleWord(userId: string, raw: string) {
    const applied = applyWordAnswer(this.#state, userId, raw, Date.now());
    if (!applied) return;
    await this.#persist();
    this.#ack(userId, applied.ack);
    this.#broadcast({
      type: "word_cloud",
      index: this.#state.questionIndex,
      words: applied.words,
    });
    this.#broadcastProgress();
  }

  async #end() {
    if (this.#state.phase === "ended") return;
    await this.ctx.storage.deleteAlarm();
    this.#state.phase = "ended";
    await this.#persist();
    const endedAt = new Date().toISOString();
    await updateSessionStatus(this.env.DB, this.#state.sessionId, {
      status: "ended",
      endedAt,
    });
    await replaceSessionScores(
      this.env.DB,
      this.#state.sessionId,
      podiumRows(this.#state, this.#state.sessionId),
    );
    this.#broadcast(endedPayload(this.#state));
  }

  #ack(userId: string, body: object) {
    for (const socket of this.ctx.getWebSockets(userId)) {
      sendSocket(socket, { type: "answer_ack", ...body });
    }
  }

  #broadcastProgress() {
    this.#broadcast({
      type: "answer_progress",
      answered: Object.keys(this.#state.answers).length,
      players: Object.keys(this.#state.players).length,
    });
  }

  async #persist() {
    await this.ctx.storage.put("room", this.#state);
  }

  #broadcast(payload: unknown) {
    for (const socket of this.ctx.getWebSockets()) sendSocket(socket, payload);
  }
}
