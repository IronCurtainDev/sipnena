import { Check, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { AiyoMark } from "./aiyo-mark";
import { playAiyoSfx, unlockAiyoSfx } from "./live-sfx";
import type { AiyoWord, LiveMessage } from "./live-socket";
import { PlayerRank } from "./player-rank";
import { useCountdown } from "./presenter-question";
import type { AiyoCopy } from "./strings";
import { AiyoWordCloud } from "./word-cloud-view";

const LETTERS = ["A", "B", "C", "D"];

export function PlayerBody({
  copy,
  message,
  picked,
  points,
  word,
  sentWords,
  cloud,
  playerKey,
  displayName,
  avatar,
  onPick,
  onWord,
  onSendWord,
}: {
  copy: AiyoCopy;
  message: LiveMessage | null;
  picked: number | null;
  points: number | null;
  word: string;
  sentWords: string[];
  cloud: AiyoWord[];
  playerKey: string;
  displayName?: string;
  avatar?: string;
  onPick: (index: number) => void;
  onWord: (value: string) => void;
  onSendWord: () => void;
}) {
  const heard = useRef("");

  useEffect(() => {
    if (!message) return;
    const key =
      message.type === "results"
        ? `r-${message.index}-${message.kind}`
        : message.type === "leaderboard" || message.type === "ended"
          ? `b-${message.type}`
          : "";
    if (!key || key === heard.current) return;
    heard.current = key;
    if (message.type === "results" && message.kind === "mcq") {
      const earned = points ?? message.youPoints ?? 0;
      playAiyoSfx(earned > 0 ? "correct" : "wrong");
    }
    if (message.type === "leaderboard" || message.type === "ended") {
      playAiyoSfx("podium");
    }
  }, [message, points]);

  if (!message) return <p>{copy.loading}</p>;
  if (message.type === "lobby") {
    const [headline, soon] = copy.waiting.split("\n");
    return (
      <div className="aiyo-phase-in flex flex-1 flex-col items-center justify-center gap-3 text-center">
        <AiyoMark />
        <div className="mt-6 flex items-center gap-2 text-[var(--as-green)]">
          <span className="aiyo-float text-3xl" aria-hidden>
            {avatar ?? "🙂"}
          </span>
          <span className="text-lg font-semibold">
            {displayName ?? copy.you}
          </span>
        </div>
        <h1 className="mt-2 text-3xl font-semibold text-[var(--as-ink)]">
          {headline}
        </h1>
        {soon ? <p className="text-[var(--as-muted)]">{soon}</p> : null}
      </div>
    );
  }
  if (message.type === "question" && message.kind === "word_cloud") {
    return (
      <WordPlay
        copy={copy}
        prompt={message.prompt}
        word={word}
        sentWords={sentWords}
        cloud={cloud}
        onWord={onWord}
        onSend={onSendWord}
      />
    );
  }
  if (message.type === "question") {
    return (
      <McqPlay
        copy={copy}
        prompt={message.prompt}
        options={message.options}
        picked={picked}
        endsAt={message.endsAt}
        serverNow={message.serverNow}
        onPick={(index) => {
          unlockAiyoSfx();
          onPick(index);
        }}
      />
    );
  }
  if (message.type === "results") {
    const earned = points ?? message.youPoints ?? null;
    const won = typeof earned === "number" && earned > 0;
    return (
      <div className="aiyo-phase-in space-y-5 text-center">
        {message.kind === "mcq" ? (
          <div
            className={`mx-auto flex size-16 items-center justify-center rounded-full ${
              won
                ? "bg-[var(--as-green)] text-white"
                : "bg-[var(--as-track)] text-[var(--as-ink)]"
            }`}
          >
            {won ? (
              <Check className="size-9" aria-hidden />
            ) : (
              <X className="size-9" aria-hidden />
            )}
          </div>
        ) : null}
        {message.kind === "word_cloud" ? (
          <AiyoWordCloud words={message.words} compact />
        ) : (
          <h1 className="text-3xl font-semibold text-[var(--as-ink)]">
            {won ? copy.correct : copy.answerLocked}
          </h1>
        )}
        {typeof earned === "number" && message.kind === "mcq" ? (
          <p className="text-2xl font-bold text-[var(--as-pink)]">
            +{earned} {copy.points}
          </p>
        ) : null}
        {message.explanation ? (
          <p className="rounded-2xl bg-[var(--as-track)] px-4 py-3 text-[var(--as-muted)]">
            {message.explanation}
          </p>
        ) : null}
        {message.kind === "mcq" ? (
          <p className="text-sm font-semibold text-[var(--as-muted)]">
            {copy.waitingPodium}
          </p>
        ) : null}
      </div>
    );
  }
  if (message.type === "leaderboard" || message.type === "ended") {
    const mine = message.leaderboard.find((row) => row.userId === playerKey);
    return (
      <PlayerRank
        copy={copy}
        mine={mine}
        rows={message.leaderboard}
        playerKey={playerKey}
      />
    );
  }
  return null;
}

function McqPlay({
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

function WordPlay({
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
