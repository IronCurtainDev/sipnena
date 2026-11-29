import { useEffect, useRef, useState } from "react";
import type { AiyoLiveResult } from "@repo/contracts";
import { Volume2, VolumeX } from "lucide-react";
import { endAiyoSession, getAiyoSessionResults } from "./api";
import { AiyoColumnChart } from "./column-chart";
import {
  isAiyoSfxMuted,
  playAiyoSfx,
  setAiyoSfxMuted,
  startAiyoLobbyLoop,
  stopAiyoLobbyLoop,
  unlockAiyoSfx,
} from "./live-sfx";
import {
  openAiyoLiveSocket,
  type AiyoWord,
  type LiveMessage,
} from "./live-socket";
import { PresentJoinBar } from "./present-join-bar";
import { AiyoPresenterLobby } from "./presenter-lobby";
import { AiyoPodium } from "./presenter-podium";
import { AiyoQuestionPhase } from "./presenter-question";
import type { AiyoCopy } from "./strings";
import { AiyoWordCloud } from "./word-cloud-view";

type PresenterProps = {
  copy: AiyoCopy;
  joinCode: string;
  sessionId: string;
  quizTitle: string;
  onExit: () => void;
  onReset?: () => void;
};

export function AiyoPresenterStage({
  copy,
  joinCode,
  sessionId,
  quizTitle,
  onExit,
  onReset,
}: PresenterProps) {
  void quizTitle;
  const [message, setMessage] = useState<LiveMessage | null>(null);
  const [words, setWords] = useState<AiyoWord[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<AiyoLiveResult[] | null>(null);
  const [muted, setMuted] = useState(() => isAiyoSfxMuted());
  const [progress, setProgress] = useState({ answered: 0, players: 0 });
  const sendRef = useRef<(payload: object) => void>(() => {});
  const lastPhase = useRef("");

  useEffect(() => {
    const client = openAiyoLiveSocket(
      joinCode,
      "host",
      (next) => {
        if (next.type === "answer_progress") {
          setProgress({ answered: next.answered, players: next.players });
          return;
        }
        if (next.type === "lobby") {
          setProgress({ answered: 0, players: next.players.length });
        }
        if (next.type === "word_cloud") {
          setWords(next.words);
          return;
        }
        if (next.type === "question") {
          setWords(next.cloud ?? []);
          setProgress((prev) => ({ answered: 0, players: prev.players }));
        }
        if (next.type === "results" && next.kind === "word_cloud") {
          setWords(next.words);
        }
        setMessage(next);
        if (next.type === "ended") {
          void getAiyoSessionResults(sessionId)
            .then((data) => setSaved(data.results))
            .catch(() => setSaved(null));
        }
      },
      () => setError(copy.error),
    );
    sendRef.current = client.send;
    return () => {
      stopAiyoLobbyLoop();
      client.close();
    };
  }, [joinCode, sessionId, copy.error]);

  useEffect(() => {
    if (!message) return;
    const key =
      message.type === "results"
        ? `results-${message.kind}-${message.index}`
        : message.type === "question"
          ? `question-${message.index}`
          : message.type === "leaderboard"
            ? `board-${message.index ?? "x"}`
            : message.type;
    if (key === lastPhase.current) return;
    lastPhase.current = key;
    if (message.type === "lobby") startAiyoLobbyLoop();
    else stopAiyoLobbyLoop();
    if (message.type === "question") playAiyoSfx("join");
    if (message.type === "results" && message.kind === "mcq")
      playAiyoSfx("reveal");
    if (message.type === "leaderboard" || message.type === "ended") {
      playAiyoSfx("podium");
    }
  }, [message]);

  const send = (payload: object) => {
    unlockAiyoSfx();
    sendRef.current(payload);
  };
  const lobbyPlayers = message?.type === "lobby" ? message.players : [];

  return (
    <div
      className="aiyo-slide fixed inset-0 z-50 flex flex-col bg-white"
      data-testid="aiyoquiz-host"
    >
      {message?.type !== "lobby" && message !== null ? (
        <PresentJoinBar joinCode={joinCode} />
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col overflow-auto">
        {error ? (
          <p className="px-6 pt-4 text-sm text-red-700">{error}</p>
        ) : null}
        {message?.type === "lobby" || !message ? (
          <AiyoPresenterLobby
            joinCode={joinCode}
            players={lobbyPlayers}
          />
        ) : null}
        {message?.type === "question" ? (
          <AiyoQuestionPhase
            message={message}
            words={words}
            progress={progress}
          />
        ) : null}
        {message?.type === "results" ? (
          <div className="aiyo-phase-in flex flex-1 flex-col px-4 py-8 sm:px-8">
            <h1 className="text-center text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
              {message.prompt}
            </h1>
            <div className="mt-8 flex flex-1 flex-col justify-center">
              {message.kind === "word_cloud" ? (
                <AiyoWordCloud words={words} />
              ) : (
                <AiyoColumnChart
                  options={message.options}
                  counts={message.counts}
                  correctIndex={message.correctIndex}
                  testId="aiyoquiz-result-bars"
                />
              )}
            </div>
          </div>
        ) : null}
        {message?.type === "leaderboard" || message?.type === "ended" ? (
          <AiyoPodium
            key={
              message.type === "ended" ? "ended" : `board-${message.index ?? 0}`
            }
            rows={message.leaderboard}
            last={
              message.type === "ended" ||
              (message.type === "leaderboard" && message.last !== false)
            }
            onNext={() => send({ type: "next" })}
          />
        ) : null}
        {message?.type === "ended" && saved ? (
          <p className="pb-2 text-center text-sm text-[var(--as-muted)]">
            {copy.results}: {saved.length}
          </p>
        ) : null}
        {message?.type === "lobby" || !message ? (
          <div className="flex justify-center pb-10">
            <button
              type="button"
              data-testid="aiyoquiz-start"
              className="min-h-12 rounded-full bg-[var(--as-pink)] px-10 text-lg font-bold text-white"
              onClick={() => send({ type: "start" })}
            >
              {copy.start}
            </button>
          </div>
        ) : null}
      </div>
      <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[var(--as-line)] px-4 py-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--as-pink-soft)] px-3 py-1 text-xs font-bold text-[var(--as-pink)]"
          data-testid="aiyoquiz-presenting-status"
        >
          <span className="size-2 animate-pulse rounded-full bg-[var(--as-pink)]" />
          Presenting
        </span>
        {message?.type === "question" ? (
          <FooterButton
            testId="aiyoquiz-reveal"
            onClick={() => send({ type: "show_results" })}
          >
            {copy.reveal}
          </FooterButton>
        ) : null}
        {message?.type === "results" && message.kind === "mcq" ? (
          <FooterButton
            testId="aiyoquiz-leaderboard"
            onClick={() => send({ type: "show_leaderboard" })}
          >
            {copy.showBoard}
          </FooterButton>
        ) : null}
        {message?.type !== "ended" ? (
          <FooterButton onClick={() => send({ type: "end" })}>
            {copy.end}
          </FooterButton>
        ) : null}
        <FooterButton
          testId="aiyoquiz-stop-presenting"
          onClick={() => {
            send({ type: "end" });
            void endAiyoSession(sessionId)
              .catch(() => {})
              .finally(() => onExit());
          }}
        >
          Stop presenting
        </FooterButton>
        {onReset ? (
          <FooterButton testId="aiyoquiz-reset" onClick={onReset}>
            Reset
          </FooterButton>
        ) : null}
        <button
          type="button"
          data-testid="aiyoquiz-sound-toggle"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold"
          aria-pressed={!muted}
          onClick={() => {
            unlockAiyoSfx();
            const next = !muted;
            setAiyoSfxMuted(next);
            setMuted(next);
            if (!next && message?.type === "lobby") startAiyoLobbyLoop();
          }}
        >
          {muted ? (
            <VolumeX className="size-4" aria-hidden />
          ) : (
            <Volume2 className="size-4" aria-hidden />
          )}
          {muted ? "Sound off" : "Sound on"}
        </button>
        <button
          type="button"
          className="min-h-10 rounded-lg px-3 text-sm font-semibold text-[var(--as-muted)]"
          onClick={onExit}
        >
          {copy.back}
        </button>
      </footer>
    </div>
  );
}

function FooterButton({
  children,
  onClick,
  testId,
}: {
  children: string;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      className="min-h-10 rounded-lg px-3 text-sm font-semibold text-[var(--as-ink)]"
      onClick={onClick}
    >
      {children}
    </button>
  );
}
