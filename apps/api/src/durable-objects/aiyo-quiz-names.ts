import {
  issuedEntry,
  type IssuedEntry,
  type PlayerState,
} from "./aiyo-quiz-scoring";

export function takenAiyoNames(
  issued: Record<string, IssuedEntry | string>,
  players: Record<string, Pick<PlayerState, "displayName">>,
) {
  const taken = new Set<string>();
  for (const value of Object.values(issued)) {
    const entry = issuedEntry(value);
    if (entry) taken.add(entry.displayName);
  }
  for (const player of Object.values(players)) taken.add(player.displayName);
  return taken;
}

export const AIYO_PLAYER_NAMES = [
  "Bright Panda",
  "Swift Fox",
  "Calm Otter",
  "Lucky Finch",
  "Bold Tiger",
  "Quiet Owl",
  "Sunny Hare",
  "Brave Lion",
  "Kind Whale",
  "Nimble Frog",
  "Gentle Deer",
  "Happy Koala",
  "Clever Crow",
  "Steady Bear",
  "Merry Seal",
  "Amber Lynx",
];

function uniquifyAiyoName(base: string, taken: Set<string>) {
  if (!taken.has(base)) return base;
  for (let suffix = 2; suffix < 100; suffix += 1) {
    const suffixPart = ` ${suffix}`;
    const named = `${base.slice(0, Math.max(1, 24 - suffixPart.length))}${suffixPart}`;
    if (!taken.has(named)) return named;
  }
  return `Player ${taken.size + 1}`.slice(0, 24);
}

export function nextAiyoName(taken: Set<string>, preferred?: string) {
  const requested = preferred?.trim() ?? "";
  if (requested) return uniquifyAiyoName(requested.slice(0, 24), taken);
  const free = AIYO_PLAYER_NAMES.filter((name) => !taken.has(name));
  const pool = free.length ? free : AIYO_PLAYER_NAMES;
  const base = pool[Math.floor(Math.random() * pool.length)] ?? "Bright Panda";
  return uniquifyAiyoName(base, taken);
}
