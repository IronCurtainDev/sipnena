export type AiyoSfx =
  | "join"
  | "tick"
  | "reveal"
  | "correct"
  | "wrong"
  | "podium"
  | "cheer";

const MUTE_KEY = "aiyoquiz-sfx-muted";
const BASE = "/aiyoquiz";

let muted =
  typeof sessionStorage !== "undefined" &&
  sessionStorage.getItem(MUTE_KEY) === "1";
let unlocked = false;
const cache = new Map<string, HTMLAudioElement>();
let lobbyLoop: HTMLAudioElement | null = null;

function clip(name: string) {
  let audio = cache.get(name);
  if (!audio) {
    audio = new Audio(`${BASE}/${name}.wav`);
    audio.preload = "auto";
    cache.set(name, audio);
  }
  return audio;
}

export function isAiyoSfxMuted() {
  return muted;
}

export function setAiyoSfxMuted(next: boolean) {
  muted = next;
  try {
    sessionStorage.setItem(MUTE_KEY, next ? "1" : "0");
  } catch {
    /* private mode */
  }
  if (next) stopAiyoLobbyLoop();
}

/** Call from a user gesture so later SFX can play under autoplay rules. */
export function unlockAiyoSfx() {
  if (unlocked) return;
  unlocked = true;
  try {
    const probe = clip("tick");
    probe.volume = 0;
    void probe.play().then(() => {
      probe.pause();
      probe.currentTime = 0;
      probe.volume = 1;
    });
  } catch {
    /* ignore */
  }
}

function playCelebrateChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.08;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
    window.setTimeout(() => void ctx.close().catch(() => {}), 800);
  } catch {
    /* ignore */
  }
}

export function playAiyoSfx(name: AiyoSfx) {
  if (muted || typeof window === "undefined") return;
  try {
    const audio = clip(name).cloneNode(true) as HTMLAudioElement;
    audio.volume =
      name === "tick" ? 0.45 : name === "cheer" ? 0.85 : 0.7;
    void audio.play();
    if (name === "podium" || name === "cheer") playCelebrateChime();
  } catch {
    /* ignore */
  }
}

export function startAiyoLobbyLoop() {
  if (muted || typeof window === "undefined") return;
  if (!lobbyLoop) {
    lobbyLoop = clip("lobby-loop");
    lobbyLoop.loop = true;
    lobbyLoop.volume = 0.18;
  }
  void lobbyLoop.play().catch(() => {
    /* needs gesture */
  });
}

export function stopAiyoLobbyLoop() {
  if (!lobbyLoop) return;
  lobbyLoop.pause();
  lobbyLoop.currentTime = 0;
}
