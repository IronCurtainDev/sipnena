import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { AiyoMark } from "./aiyo-mark";
import { encodeQr } from "./join-qr";

export function aiyoJoinUrl(joinCode: string) {
  return `${window.location.origin}/aiyoquiz/join?code=${encodeURIComponent(joinCode)}`;
}

/** Slim top bar shown during all phases (URL + mark only). */
export function PresentJoinBar({ joinCode }: { joinCode: string }) {
  const joinUrl = aiyoJoinUrl(joinCode);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const visible = joinUrl.replace(/^https?:\/\//, "");

  const copyLink = () => {
    void copyText(joinUrl).then((ok) => {
      setCopyState(ok ? "copied" : "failed");
      window.setTimeout(() => setCopyState("idle"), 2400);
    });
  };

  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--as-line)] bg-white px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 truncate text-sm text-[var(--as-ink)]">
          To join, go to:{" "}
          <span
            className="font-semibold select-all"
            data-testid="aiyoquiz-join-url"
          >
            {visible}
          </span>
        </span>
        <button
          type="button"
          data-testid="aiyoquiz-copy-link"
          className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-[var(--as-line)] px-2.5 text-xs font-bold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)]"
          onClick={copyLink}
        >
          {copyState === "copied"
            ? "Copied"
            : copyState === "failed"
              ? "Copy failed"
              : "Copy link"}
        </button>
      </div>
      <AiyoMark />
    </header>
  );
}

/** Large QR code rendered as an SVG (used in lobby splash). */
export function LobbyQr({ text }: { text: string }) {
  const grid = encodeQr(text);
  if (!grid) return null;
  const size = grid.length;
  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      className="size-28 sm:size-40 lg:size-48"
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
