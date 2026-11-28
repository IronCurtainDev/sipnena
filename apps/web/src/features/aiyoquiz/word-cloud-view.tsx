import type { AiyoWord } from "./live-socket";

function hashWord(text: string) {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 33 + text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function place(text: string, seed: number) {
  const mixed = hashWord(text) ^ (seed * 997);
  return {
    x: 4 + (mixed % 74),
    y: 6 + ((mixed >>> 8) % 72),
  };
}

export function AiyoWordCloud({
  words,
  compact = false,
}: {
  words: AiyoWord[];
  compact?: boolean;
}) {
  const max = words.reduce((best, word) => Math.max(best, word.count), 1);
  const seed = words.reduce((total, word) => total + word.count, 0);

  return (
    <div
      className={`aiyo-cloud ${compact ? "aiyo-cloud-compact" : ""}`}
      data-testid="aiyoquiz-word-cloud"
    >
      {words.map((word) => {
        const spot = place(word.text, seed);
        const size = 1.05 + (word.count / max) * (compact ? 0.7 : 1.6);
        return (
          <span
            key={word.text}
            className="aiyo-cloud-word"
            style={{ ["--x" as string]: spot.x, ["--y" as string]: spot.y }}
          >
            <span
              className="aiyo-word-drift"
              style={{ animationDelay: `${(hashWord(word.text) % 12) / 10}s` }}
            >
              <span className="aiyo-word-in">
                <span
                  className="font-extrabold leading-none text-[var(--as-ink)]"
                  style={{ fontSize: `${size}rem` }}
                >
                  {word.text}
                  <span className="ml-1 align-middle text-sm font-bold text-[var(--as-muted)]">
                    {word.count}
                  </span>
                </span>
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
}
