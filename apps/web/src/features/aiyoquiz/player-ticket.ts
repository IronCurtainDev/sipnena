import { defaultAiyoAvatar, isAiyoAvatar, type AiyoAvatar } from "./avatars";

const STORAGE_KEY = "sipnena.aiyoquiz.ticket";

export type AiyoPlayerTicket = {
  joinCode: string;
  playerKey: string;
  displayName: string;
  avatar?: AiyoAvatar;
};

export function saveAiyoPlayer(ticket: AiyoPlayerTicket) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ticket));
}

export function clearAiyoPlayer() {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function readAiyoPlayer(joinCode: string): AiyoPlayerTicket | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const ticket = JSON.parse(raw) as AiyoPlayerTicket;
    if (ticket.joinCode !== joinCode || !ticket.playerKey) return null;
    return {
      ...ticket,
      avatar: isAiyoAvatar(ticket.avatar) ? ticket.avatar : defaultAiyoAvatar(),
    };
  } catch {
    return null;
  }
}
