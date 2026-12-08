import { defaultAiyoAvatar, isAiyoAvatar, type AiyoAvatar } from "./avatars";

const STORAGE_KEY = "nenaloka.aiyoquiz.ticket";

export type AiyoPlayerTicket = {
  joinCode: string;
  playerKey: string;
  displayName: string;
  avatar?: AiyoAvatar;
};

function parseTicket(raw: string | null): AiyoPlayerTicket | null {
  if (!raw) return null;
  try {
    const ticket = JSON.parse(raw) as AiyoPlayerTicket;
    if (!ticket.joinCode || !ticket.playerKey) return null;
    return {
      ...ticket,
      avatar: isAiyoAvatar(ticket.avatar) ? ticket.avatar : defaultAiyoAvatar(),
    };
  } catch {
    return null;
  }
}

export function saveAiyoPlayer(ticket: AiyoPlayerTicket) {
  const payload = JSON.stringify(ticket);
  localStorage.setItem(STORAGE_KEY, payload);
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // sessionStorage may be blocked; localStorage is the source of truth.
  }
}

export function clearAiyoPlayer() {
  localStorage.removeItem(STORAGE_KEY);
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function readAiyoPlayer(joinCode: string): AiyoPlayerTicket | null {
  try {
    let ticket = parseTicket(localStorage.getItem(STORAGE_KEY));
    if (!ticket) {
      const legacy = parseTicket(sessionStorage.getItem(STORAGE_KEY));
      if (legacy) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
        sessionStorage.removeItem(STORAGE_KEY);
        ticket = legacy;
      }
    }
    if (!ticket || ticket.joinCode !== joinCode || !ticket.playerKey) {
      return null;
    }
    return ticket;
  } catch {
    return null;
  }
}
