import { useState } from "react";
import { AiyoMark } from "./aiyo-mark";
import { encodeQr } from "./join-qr";

export function aiyoJoinUrl(joinCode: string) {
  return `${window.location.origin}/aiyoquiz/join?code=${encodeURIComponent(joinCode)}`;
}

export function PresentJoinBar({ joinCode }: { joinCode: string }) {
  const joinUrl = aiyoJoinUrl(joinCode);
  const [copied, setCopied] = useState(false);
  const visible = joinUrl.replace(/^https?:\/\//, "");

  const copyLink = () => {
    void navigator.clipboard.writeText(joinUrl).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--as-line)] bg-white px-4 py-2.5">
      <button
        type="button"
        data-testid="aiyoquiz-copy-link"
        className="min-w-0 truncate text-left text-sm text-[var(--as-ink)]"
        onClick={copyLink}
      >
        To join, go to:{" "}
        <span className="font-semibold" data-testid="aiyoquiz-join-url">
          {copied ? "Link copied" : visible}
        </span>
      </button>
      <span className="sr-only" data-testid="aiyoquiz-join-code">
        {joinCode}
      </span>
      <div className="flex shrink-0 items-center gap-3">
        <JoinQr text={joinUrl} />
        <AiyoMark />
      </div>
    </header>
  );
}

function JoinQr({ text }: { text: string }) {
  const grid = encodeQr(text);
  if (!grid) return null;
  const size = grid.length;
  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      className="size-10 text-[var(--as-ink)]"
      role="img"
      aria-label="Join QR code"
    >
      <rect x={-2} y={-2} width={size + 4} height={size + 4} fill="white" />
      {grid.flatMap((row, y) =>
        row.map((dark, x) =>
          dark ? (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill="currentColor"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
