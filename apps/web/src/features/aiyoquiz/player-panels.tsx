import { Check, Users, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { AiyoMark } from "./aiyo-mark";
import { playAiyoSfx, unlockAiyoSfx } from "./live-sfx";
import type { AiyoWord, LiveMessage } from "./live-socket";
import { McqPlay, WordPlay } from "./player-question-panels";
import { PlayerRank } from "./player-rank";
import type { AiyoCopy } from "./strings";
import { AiyoWordCloud } from "./word-cloud-view";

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
  onJoinOther,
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
  onJoinOther?: () => void;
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
    const count = message.players.length;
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
        <p
          data-testid="aiyoquiz-lobby-player-count"
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--as-track)] px-3.5 py-1.5 text-xs font-bold text-[var(--as-ink)]"
        >
          <Users className="size-3.5 text-[var(--as-pink)]" aria-hidden />
          {count === 1 ? "1 student in lobby" : `${count} students in lobby`}
        </p>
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
      <div className="space-y-5">
        <PlayerRank
          copy={copy}
          mine={mine}
          rows={message.leaderboard}
          playerKey={playerKey}
        />
        {message.type === "ended" && onJoinOther ? (
          <button
            type="button"
            onClick={onJoinOther}
            className="min-h-12 w-full rounded-xl border border-[var(--as-line)] bg-white px-5 text-sm font-bold text-[var(--as-ink)] hover:bg-[var(--as-track)]"
          >
            Join another quiz
          </button>
        ) : null}
      </div>
    );
  }
  return null;
}
