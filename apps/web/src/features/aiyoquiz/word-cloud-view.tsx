import type { AiyoWord } from "./live-socket";

function hashWord(text: string) {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 33 + text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

/** Stable hash placement; size only clamps inward so counts never reshuffle spots. */
function place(text: string, fontRem: number) {
  const hash = hashWord(text);
  const widthPct = Math.min(42, Math.max(10, text.length * fontRem * 1.15 + 6));
  const heightPct = Math.min(28, Math.max(8, fontRem * 7 + 4));
  const maxX = Math.max(8, 96 - widthPct);
  const maxY = Math.max(8, 94 - heightPct);
  return {
    x: Math.min(4 + (hash % 88), maxX),
    y: Math.min(4 + ((hash >>> 8) % 88), maxY),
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

  return (
    <div
      className={`aiyo-cloud ${compact ? "aiyo-cloud-compact" : ""}`}
      data-testid="aiyoquiz-word-cloud"
    >
      {words.map((word) => {
        const size = 1.05 + (word.count / max) * (compact ? 0.7 : 1.6);
        const spot = place(word.text, size);
        return (
          <span
            key={word.text}
            className="aiyo-cloud-word"
            style={{ ["--x" as string]: spot.x, ["--y" as string]: spot.y }}
          >
            <span
              className="aiyo-word-drift"
              style={{
                animationDelay: `${((hashWord(word.text) % 25) / 10).toFixed(1)}s`,
              }}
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
