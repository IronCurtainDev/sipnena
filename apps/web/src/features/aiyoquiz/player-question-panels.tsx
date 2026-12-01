import { unlockAiyoSfx } from "./live-sfx";
import { useCountdown, useQuestionOpen } from "./presenter-question";
import type { AiyoCopy } from "./strings";

const LETTERS = ["A", "B", "C", "D"];

export function McqPlay({
  copy,
  prompt,
  options,
  picked,
  opensAt,
  endsAt,
  serverNow,
  onPick,
}: {
  copy: AiyoCopy;
  prompt: string;
  options: string[];
  picked: number | null;
  opensAt: number;
  endsAt: number;
  serverNow: number;
  onPick: (index: number) => void;
}) {
  const open = useQuestionOpen(opensAt, serverNow);
  const seconds = useCountdown(endsAt, serverNow);
  const urgent = open && seconds > 0 && seconds <= 5;

  if (!open) {
    return (
      <div
        className="aiyo-phase-in space-y-5 text-center"
        data-testid="aiyoquiz-question-cue"
      >
        <h1 className="text-2xl font-extrabold leading-tight">{prompt}</h1>
        <p className="text-base font-semibold text-[var(--as-muted)]">
          {copy.getReady}
        </p>
        <div className="flex items-center justify-center gap-2.5" aria-hidden>
          <span className="aiyo-bounce-dot size-3 rounded-full bg-[var(--as-pink)]" />
          <span
            className="aiyo-bounce-dot size-3 rounded-full bg-[var(--as-gold)]"
            style={{ animationDelay: "160ms" }}
          />
          <span
            className="aiyo-bounce-dot size-3 rounded-full bg-[var(--as-blue)]"
            style={{ animationDelay: "320ms" }}
          />
        </div>
      </div>
    );
  }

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
  onWord,
  onSend,
}: {
  copy: AiyoCopy;
  prompt: string;
  word: string;
  sentWords: string[];
  onWord: (value: string) => void;
  onSend: () => void;
}) {
  const full = sentWords.length >= 12;
  const trimmed = word.trim();
  const duplicate =
    trimmed.length > 0 &&
    sentWords.some(
      (item) => item.toLocaleLowerCase() === trimmed.toLocaleLowerCase(),
    );
  return (
    <div className="aiyo-phase-in space-y-4">
      <h1 className="text-2xl font-extrabold">{prompt}</h1>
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
            if (!trimmed || duplicate) return;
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
          {duplicate ? (
            <p className="text-sm font-semibold text-[var(--as-muted)]">
              {copy.wordDuplicate}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={!trimmed || duplicate}
            className="min-h-14 w-full rounded-lg bg-[var(--as-pink)] text-base font-bold text-white disabled:opacity-50"
          >
            {copy.wordPrompt}
          </button>
        </form>
      )}
    </div>
  );
}
