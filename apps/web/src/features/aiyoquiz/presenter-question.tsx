import { useEffect, useRef, useState } from "react";
import { playAiyoSfx } from "./live-sfx";
import type { AiyoWord, LiveMessage } from "./live-socket";
import { AiyoFastIntro } from "./presenter-intro";
import { AiyoWordCloud } from "./word-cloud-view";

export function useCountdown(endsAt: number, serverNow: number) {
  const [clock] = useState(() => ({ offset: serverNow - Date.now() }));
  const [left, setLeft] = useState(() => Math.max(0, endsAt - serverNow));
  useEffect(() => {
    const tick = () => {
      setLeft(Math.max(0, endsAt - (Date.now() + clock.offset)));
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [endsAt, clock]);
  return Math.ceil(left / 1000);
}

/** True once the synced clock reaches opensAt (answers + timer open). */
export function useQuestionOpen(opensAt: number, serverNow: number) {
  const [clock] = useState(() => ({ offset: serverNow - Date.now() }));
  const [open, setOpen] = useState(() => serverNow >= opensAt);
  useEffect(() => {
    const tick = () => {
      setOpen(Date.now() + clock.offset >= opensAt);
    };
    tick();
    if (Date.now() + clock.offset >= opensAt) return;
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [opensAt, clock]);
  return open;
}

/** Keeps the countdown mounted through the fast-points intro. */
export function AiyoQuestionPhase({
  message,
  words,
  progress,
}: {
  message: Extract<LiveMessage, { type: "question" }>;
  words: AiyoWord[];
  progress: { answered: number; players: number };
}) {
  const open = useQuestionOpen(message.opensAt, message.serverNow);
  const intro =
    message.kind === "mcq" && Boolean(message.fasterAnswers) && !open;
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        className={intro ? "invisible" : "flex flex-1 flex-col"}
        aria-hidden={intro}
      >
        <AiyoPresenterQuestion
          key={message.index}
          index={message.index}
          total={message.total}
          kind={message.kind}
          prompt={message.prompt}
          endsAt={message.endsAt}
          serverNow={message.serverNow}
          words={words}
          progress={progress}
        />
      </div>
      {intro ? (
        <div className="absolute inset-0 flex flex-col bg-white">
          <AiyoFastIntro prompt={message.prompt} />
        </div>
      ) : null}
    </div>
  );
}

export function AiyoPresenterQuestion({
  index,
  total,
  kind,
  prompt,
  endsAt,
  serverNow,
  words,
  progress,
}: {
  index: number;
  total: number;
  kind: "mcq" | "word_cloud";
  prompt: string;
  endsAt: number;
  serverNow: number;
  words: AiyoWord[];
  progress: { answered: number; players: number };
}) {
  const seconds = useCountdown(endsAt, serverNow);
  const lastTick = useRef<number | null>(null);
  const totalSec = Math.max(1, Math.round((endsAt - serverNow) / 1000));
  const ringProgress = Math.min(1, Math.max(0, seconds / totalSec));
  const urgent = seconds > 0 && seconds <= 5;
  const ring = 2 * Math.PI * 54;

  useEffect(() => {
    if (!urgent) return;
    if (lastTick.current === seconds) return;
    lastTick.current = seconds;
    playAiyoSfx("tick");
  }, [seconds, urgent]);

  if (kind === "word_cloud") {
    return (
      <div
        className="aiyo-phase-in flex w-full flex-1 flex-col px-6 py-8"
        data-testid="aiyoquiz-question"
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <h2 className="max-w-5xl text-left text-4xl font-semibold leading-tight text-[var(--as-ink)] sm:text-5xl">
              {prompt}
            </h2>
            <p
              data-testid="aiyoquiz-host-answered-count"
              className="mt-3 text-sm font-semibold text-[var(--as-muted)]"
            >
              Answered: {progress.answered} / {progress.players} students
            </p>
          </div>
          <p className="text-3xl font-semibold text-[var(--as-muted)]">
            {seconds}
          </p>
        </div>
        <div className="mt-6 w-full flex-1">
          <AiyoWordCloud words={words} />
        </div>
      </div>
    );
  }

  return (
    <div
      className="aiyo-phase-in flex w-full flex-1 flex-col items-center px-6 py-8 text-center"
      data-testid="aiyoquiz-question"
    >
      <p className="text-sm font-semibold text-[var(--as-muted)]">
        Quiz question {index + 1} of {total}
      </p>
      <h2 className="mt-4 max-w-5xl text-4xl font-semibold leading-tight text-[var(--as-ink)] sm:text-5xl">
        {prompt}
      </h2>
      <p
        data-testid="aiyoquiz-host-answered-count"
        className="mt-4 text-sm font-semibold text-[var(--as-muted)]"
      >
        Answered: {progress.answered} / {progress.players} students
      </p>
      <div
        className={`relative mt-10 flex size-40 items-center justify-center rounded-full bg-[var(--as-track)] ${
          urgent ? "aiyo-countdown-pulse" : ""
        }`}
      >
        <svg
          className="absolute inset-2 -rotate-90"
          viewBox="0 0 120 120"
          aria-hidden
        >
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="var(--as-pink)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={ring}
            strokeDashoffset={ring * (1 - ringProgress)}
          />
        </svg>
        <span className="relative text-5xl font-semibold text-[var(--as-ink)]">
          {seconds}
        </span>
      </div>
      <p className="mt-8 text-2xl text-[var(--as-ink)]">Look at your device!</p>
    </div>
  );
}
