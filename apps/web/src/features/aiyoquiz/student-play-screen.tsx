import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { getAiyoJoinInfo } from "./api";
import type { LiveMessage } from "./live-socket";
import { openAiyoLiveSocket } from "./live-socket";
import { PlayerBody } from "./player-panels";
import {
  clearAiyoPlayer,
  readAiyoPlayer,
  type AiyoPlayerTicket,
} from "./player-ticket";
import { StudentSessionStatusCard } from "./student-status-card";
import { useAiyoCopy } from "./use-aiyo-copy";

type StudentPlayProps = { joinCode: string };
type ConnectionPhase =
  "connecting" | "connected" | "ended" | "rejoin" | "disconnected";

export function StudentAiyoPlayScreen({ joinCode }: StudentPlayProps) {
  const { copy } = useAiyoCopy();
  const navigate = useNavigate();
  const [ticket] = useState<AiyoPlayerTicket | null>(() =>
    readAiyoPlayer(joinCode),
  );
  const [message, setMessage] = useState<LiveMessage | null>(null);
  const sendRef = useRef<(payload: object) => void>(() => {});
  const [picked, setPicked] = useState<number | null>(null);
  const [word, setWord] = useState("");
  const [sentWords, setSentWords] = useState<string[]>([]);
  const [points, setPoints] = useState<number | null>(null);
  const [phase, setPhase] = useState<ConnectionPhase>("connecting");
  const [retryKey, setRetryKey] = useState(0);
  const lastTypeRef = useRef<LiveMessage["type"] | null>(null);

  useEffect(() => {
    if (!ticket) {
      void navigate({
        to: "/student/aiyoquiz/join",
        search: { code: joinCode },
      });
    }
  }, [ticket, joinCode, navigate]);

  const inspectDrop = useCallback(async () => {
    if (lastTypeRef.current === "ended") {
      setPhase("ended");
      return;
    }
    try {
      await getAiyoJoinInfo(joinCode);
      // Session is active on server, so stored playerKey belongs to an older round.
      setPhase("rejoin");
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      if (msg.includes("ended") || msg.includes("not found")) {
        setPhase("ended");
      } else {
        setPhase("disconnected");
      }
    }
  }, [joinCode]);

  useEffect(() => {
    if (!ticket) return;
    let settled = false;
    const client = openAiyoLiveSocket(
      joinCode,
      "player",
      (next) => {
        setPhase("connected");
        if (next.type === "answer_ack") {
          if (typeof next.points === "number") setPoints(next.points);
          if (next.word) {
            const added = next.word;
            setSentWords((current) => {
              const key = added.toLocaleLowerCase();
              if (current.some((item) => item.toLocaleLowerCase() === key)) {
                return current;
              }
              return [...current, added];
            });
            setWord("");
          }
          return;
        }
        if (next.type === "word_cloud") return;
        if (next.type === "answer_progress") return;
        lastTypeRef.current = next.type;
        setMessage(next);
        if (next.type === "question") {
          setPicked(next.submitted ? (next.optionIndex ?? null) : null);
          setSentWords(next.words ?? []);
          setPoints(null);
          setWord("");
        }
      },
      () => {
        if (settled) return;
        settled = true;
        void inspectDrop();
      },
      ticket.playerKey,
      () => {
        if (settled) return;
        settled = true;
        void inspectDrop();
      },
    );
    sendRef.current = client.send;
    return () => {
      settled = true;
      client.close();
    };
  }, [joinCode, ticket, retryKey, inspectDrop]);

  const handleRejoin = () => {
    clearAiyoPlayer();
    void navigate({ to: "/student/aiyoquiz/join", search: { code: joinCode } });
  };

  const handleJoinOther = () => {
    clearAiyoPlayer();
    void navigate({ to: "/student/aiyoquiz/join" });
  };

  if (!ticket) {
    return <p className="p-6 text-[var(--as-muted)]">{copy.loading}</p>;
  }

  const endedWithoutScores =
    message?.type === "ended" &&
    message.leaderboard.every((row) => row.score === 0);

  return (
    <main
      className="aiyo-slide mx-auto flex min-h-svh w-full max-w-md flex-col gap-5 bg-white px-4 py-8"
      data-testid="aiyoquiz-play"
    >
      {message?.type !== "lobby" ? (
        <p className="flex items-center gap-2 text-sm font-semibold text-[var(--as-muted)]">
          <span aria-hidden>{ticket.avatar ?? "🙂"}</span>
          {ticket.displayName}
        </p>
      ) : null}

      {endedWithoutScores ||
      phase === "ended" ||
      phase === "rejoin" ||
      phase === "disconnected" ? (
        <StudentSessionStatusCard
          joinCode={joinCode}
          variant={
            phase === "rejoin" || phase === "disconnected" ? phase : "ended"
          }
          onRejoin={handleRejoin}
          onJoinOther={handleJoinOther}
          onRetrySocket={() => {
            setPhase("connecting");
            setRetryKey((k) => k + 1);
          }}
        />
      ) : !message ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          <span className="size-8 animate-spin rounded-full border-4 border-[var(--as-pink-soft)] border-t-[var(--as-pink)]" />
          <p className="mt-2 text-base font-semibold text-[var(--as-ink)]">
            Connecting to live quiz…
          </p>
          <p className="text-sm text-[var(--as-muted)]">
            Joining room {joinCode}
          </p>
        </div>
      ) : (
        <PlayerBody
          copy={copy}
          message={message}
          picked={picked}
          points={points}
          word={word}
          sentWords={sentWords}
          playerKey={ticket.playerKey}
          displayName={ticket.displayName}
          avatar={ticket.avatar}
          onJoinOther={handleJoinOther}
          onPick={(index) => {
            setPicked(index);
            sendRef.current({ type: "answer", optionIndex: index });
          }}
          onWord={setWord}
          onSendWord={() => {
            const text = word.trim();
            if (!text) return;
            const key = text.toLocaleLowerCase();
            if (sentWords.some((item) => item.toLocaleLowerCase() === key)) {
              return;
            }
            sendRef.current({ type: "word", text });
          }}
        />
      )}
    </main>
  );
}
