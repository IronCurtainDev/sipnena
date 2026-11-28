import {
  MAX_AIYO_PLAYERS,
  issuedEntry,
  type RoomState,
} from "./aiyo-quiz-scoring";

export function parkLobbyPlayer(state: RoomState, userId: string) {
  const player = state.players[userId];
  if (!player) return false;
  state.issued[userId] = {
    displayName: player.displayName,
    avatar: player.avatar,
  };
  delete state.players[userId];
  return true;
}

/** `joined` is a new seat. `ready` was already in the room. */
export function claimIssuedPlayer(
  state: RoomState,
  userId: string,
): "joined" | "ready" | "rejected" {
  if (state.players[userId]) return "ready";
  const ticket = issuedEntry(state.issued[userId]);
  if (!ticket) return "rejected";
  if (Object.keys(state.players).length >= MAX_AIYO_PLAYERS) return "rejected";
  delete state.issued[userId];
  state.players[userId] = {
    userId,
    displayName: ticket.displayName,
    avatar: ticket.avatar,
    score: 0,
    correctCount: 0,
    answerMsTotal: 0,
    lastPoints: 0,
  };
  return "joined";
}
