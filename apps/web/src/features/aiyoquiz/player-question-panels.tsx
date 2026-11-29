import { unlockAiyoSfx } from "./live-sfx";
import type { AiyoWord } from "./live-socket";
import { useCountdown } from "./presenter-question";
import type { AiyoCopy } from "./strings";
import { AiyoWordCloud } from "./word-cloud-view";

const LETTERS = ["A", "B", "C", "D"];

export function McqPlay({
  copy,
  prompt,
  options,
  picked,
  endsAt,
  serverNow,
  onPick,
}: {
  copy: AiyoCopy;
  prompt: string;
  options: string[];
  picked: number | null;
  endsAt: number;
  serverNow: number;
  onPick: (index: number) => void;
}) {
  const seconds = useCountdown(endsAt, serverNow);
  const urgent = seconds > 0 && seconds <= 5;
  return (
    <div className="aiyo-phase-in space-y-5">
      <div className="flex justify-center">
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full border-8 border-[var(--as-pink)] ${
            urgent ? "aiyo-countdown-pulse" : ""
          }`}
        >
          <span className="text-4xl font-semibold text-[var(--as-ink)]">
            {seconds}
          </span>
        </div>
      </div>
      <h1 className="text-2xl font-extrabold leading-tight">{prompt}</h1>
      <p className="text-sm font-semibold text-[var(--as-muted)]">
        {picked === null ? copy.yourAnswer : copy.answerLocked}
      </p>
      <div className="grid gap-3">
        {options.map((option, index) => (
          <button
            key={index}
            type="button"
            disabled={picked !== null}
            data-testid={`aiyoquiz-option-${index}`}
            className={`flex min-h-16 items-center gap-4 rounded-xl border-2 px-4 text-left ${
              picked === index
                ? "border-[var(--as-pink)] bg-[var(--as-pink-soft)]"
                : "border-[var(--as-line)] bg-white"
            }`}
            onClick={() => onPick(index)}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--as-track)] text-base font-bold text-[var(--as-ink)]">
              {LETTERS[index] ?? index + 1}
            </span>
            <span className="text-lg font-bold">{option}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function WordPlay({
  copy,
  prompt,
  word,
  sentWords,
  cloud,
  onWord,
  onSend,
}: {
  copy: AiyoCopy;
  prompt: string;
  word: string;
  sentWords: string[];
  cloud: AiyoWord[];
  onWord: (value: string) => void;
  onSend: () => void;
}) {
  const full = sentWords.length >= 12;
  return (
    <div className="aiyo-phase-in space-y-4">
      <h1 className="text-2xl font-extrabold">{prompt}</h1>
      <AiyoWordCloud words={cloud} compact />
      {sentWords.length ? (
        <p className="text-sm font-semibold text-[var(--as-muted)]">
          {sentWords.join(" · ")}
        </p>
      ) : null}
      {full ? null : (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            unlockAiyoSfx();
            onSend();
          }}
        >
          <input
            className="min-h-14 w-full rounded-xl border border-[var(--as-line)] bg-white px-4 text-2xl font-bold"
            value={word}
            maxLength={30}
            aria-label={copy.wordPrompt}
            data-testid="aiyoquiz-word-input"
            onChange={(event) => onWord(event.target.value)}
          />
          <button
            type="submit"
            className="min-h-14 w-full rounded-lg bg-[var(--as-pink)] text-base font-bold text-white"
          >
            {copy.wordPrompt}
          </button>
        </form>
      )}
    </div>
  );
}
