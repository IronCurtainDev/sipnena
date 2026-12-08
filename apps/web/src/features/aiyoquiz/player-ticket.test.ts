import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  clearAiyoPlayer,
  readAiyoPlayer,
  saveAiyoPlayer,
  type AiyoPlayerTicket,
} from "./player-ticket";

const STORAGE_KEY = "nenaloka.aiyoquiz.ticket";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

const sample: AiyoPlayerTicket = {
  joinCode: "97NEVG",
  playerKey: "player-key-1",
  displayName: "Blue Fox",
  avatar: "🦊",
};

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: memoryStorage(),
  });
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: memoryStorage(),
  });
});

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("AiyoQuiz player ticket storage", () => {
  it("persists and reads from localStorage for the matching join code", () => {
    saveAiyoPlayer(sample);
    expect(localStorage.getItem(STORAGE_KEY)).toContain("player-key-1");
    expect(readAiyoPlayer("97NEVG")).toEqual(sample);
    expect(readAiyoPlayer("OTHER1")).toBeNull();
  });

  it("migrates a legacy sessionStorage ticket into localStorage", () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

    const ticket = readAiyoPlayer("97NEVG");
    expect(ticket).toEqual(sample);
    expect(localStorage.getItem(STORAGE_KEY)).toContain("player-key-1");
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("clears both localStorage and legacy sessionStorage", () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
    clearAiyoPlayer();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(readAiyoPlayer("97NEVG")).toBeNull();
  });
});
