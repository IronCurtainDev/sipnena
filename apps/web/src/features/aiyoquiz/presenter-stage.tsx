import { useEffect, useRef, useState } from "react";
import type { AiyoLiveResult } from "@repo/contracts";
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
import { AiyoPresenterFooter } from "./presenter-footer";
import { AiyoPresenterLobby } from "./presenter-lobby";
import { AiyoPodium } from "./presenter-podium";
import { AiyoQuestionPhase } from "./presenter-question";
import { AiyoLiveNav, AiyoReviewStage } from "./presenter-review";
import type { AiyoCopy } from "./strings";
import { AiyoWordCloud } from "./word-cloud-view";

type ReviewMessage = Extract<LiveMessage, { type: "review" }>;

type PresenterProps = {
  copy: AiyoCopy;
  joinCode: string;
  sessionId: string;
  quizTitle: string;
  onExit: () => void;
  onReport?: (sessionId: string) => void;
  reportLabel?: string;
  onReset?: () => void;
};

export function AiyoPresenterStage({
  copy,
  joinCode,
  sessionId,
  quizTitle,
  onExit,
  onReport,
  reportLabel,
  onReset,
}: PresenterProps) {
  void quizTitle;
  const [message, setMessage] = useState<LiveMessage | null>(null);
  const [review, setReview] = useState<ReviewMessage | null>(null);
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
        if (next.type === "review") {
          setReview(next);
          return;
        }
        if (next.type === "answer_progress") {
          setProgress({ answered: next.answered, players: next.players });
          return;
        }
        if (next.type === "lobby") {
          setProgress({ answered: 0, players: next.players.length });
          setReview(null);
        }
        if (next.type === "word_cloud") {
          setWords(next.words);
          return;
        }
        if (next.type === "question") {
          setWords(next.cloud ?? []);
          setProgress((prev) => ({ answered: 0, players: prev.players }));
          setReview(null);
        }
        if (next.type === "results" && next.kind === "word_cloud") {
          setWords(next.words);
        }
        if (next.type === "ended") setReview(null);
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
  const inLobby = message?.type === "lobby" || !message;
  const liveIndex =
    message && "index" in message && typeof message.index === "number"
      ? message.index
      : (review?.liveIndex ?? 0);
  const total =
    message && "total" in message && typeof message.total === "number"
      ? message.total
      : (review?.total ?? 0);

  const advanceLive = () => {
    if (!message) return;
    if (message.type === "question") send({ type: "show_results" });
    else if (message.type === "results" && message.kind === "mcq")
      send({ type: "show_leaderboard" });
    else if (message.type === "results" || message.type === "leaderboard")
      send({ type: "next" });
  };
  const openReview = (index: number) => send({ type: "review", index });

  return (
    <div
      className="aiyo-slide fixed inset-0 z-50 flex flex-col bg-white"
      data-testid="aiyoquiz-host"
    >
      {message?.type !== "lobby" && message !== null ? (
        <PresentJoinBar joinCode={joinCode} />
      ) : null}
      {!inLobby && message?.type !== "ended" ? (
        <AiyoLiveNav
          review={review}
          liveIndex={liveIndex}
          total={total}
          onPrev={() =>
            openReview(review ? review.index - 1 : Math.max(0, liveIndex - 1))
          }
          onNext={() => review && openReview(review.index + 1)}
          onAdvance={advanceLive}
          onLive={() => {
            setReview(null);
            send({ type: "live" });
          }}
        />
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col overflow-auto">
        {error ? (
          <p className="px-6 pt-4 text-sm text-red-700">{error}</p>
        ) : null}
        {review ? (
          <AiyoReviewStage review={review} />
        ) : (
          <>
            {message?.type === "lobby" || !message ? (
              <AiyoPresenterLobby
                joinCode={joinCode}
                players={lobbyPlayers}
                startLabel={copy.start}
                onStart={() => send({ type: "start" })}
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
                  message.type === "ended"
                    ? "ended"
                    : `board-${message.index ?? 0}`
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
          </>
        )}
      </div>
      <AiyoPresenterFooter
        inLobby={inLobby}
        ended={message?.type === "ended"}
        endLabel={copy.end}
        backLabel={copy.back}
        muted={muted}
        onEnd={() => send({ type: "end" })}
        onStop={() => {
          send({ type: "end" });
          void endAiyoSession(sessionId)
            .catch(() => {})
            .finally(() => onExit());
        }}
        onReset={onReset}
        onReport={onReport ? () => onReport(sessionId) : undefined}
        reportLabel={reportLabel}
        onToggleSound={() => {
          unlockAiyoSfx();
          const next = !muted;
          setAiyoSfxMuted(next);
          setMuted(next);
          if (!next && message?.type === "lobby") startAiyoLobbyLoop();
        }}
        onBack={onExit}
      />
    </div>
  );
}
