import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { AiyoWord, LiveMessage } from "./live-socket";
import { openAiyoLiveSocket } from "./live-socket";
import { PlayerBody } from "./player-panels";
import { readAiyoPlayer, type AiyoPlayerTicket } from "./player-ticket";
import { useAiyoCopy } from "./use-aiyo-copy";

type StudentPlayProps = { joinCode: string };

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
  const [cloud, setCloud] = useState<AiyoWord[]>([]);
  const [points, setPoints] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ticket) {
      void navigate({ to: "/aiyoquiz/join", search: { code: joinCode } });
    }
  }, [ticket, joinCode, navigate]);

  useEffect(() => {
    if (!ticket) return;
    const client = openAiyoLiveSocket(
      joinCode,
      "player",
      (next) => {
        if (next.type === "answer_ack") {
          if (typeof next.points === "number") setPoints(next.points);
          if (next.word) {
            setSentWords((current) =>
              current.includes(next.word!) ? current : [...current, next.word!],
            );
            setWord("");
          }
          return;
        }
        if (next.type === "word_cloud") {
          setCloud(next.words);
          return;
        }
        if (next.type === "answer_progress") return;
        setMessage(next);
        if (next.type === "question") {
          setPicked(next.submitted ? (next.optionIndex ?? null) : null);
          setSentWords(next.words ?? []);
          setCloud(next.cloud ?? []);
          setPoints(null);
          setWord("");
        }
      },
      () => setError(copy.error),
      ticket.playerKey,
    );
    sendRef.current = client.send;
    return () => client.close();
  }, [joinCode, ticket, copy.error]);

  if (!ticket) {
    return <p className="p-6 text-[var(--as-muted)]">{copy.loading}</p>;
  }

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
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <PlayerBody
        copy={copy}
        message={message}
        picked={picked}
        points={points}
        word={word}
        sentWords={sentWords}
        cloud={cloud}
        playerKey={ticket.playerKey}
        displayName={ticket.displayName}
        avatar={ticket.avatar}
        onPick={(index) => {
          setPicked(index);
          sendRef.current({ type: "answer", optionIndex: index });
        }}
        onWord={setWord}
        onSendWord={() => {
          const text = word.trim();
          if (!text) return;
          sendRef.current({ type: "word", text });
        }}
      />
    </main>
  );
}
