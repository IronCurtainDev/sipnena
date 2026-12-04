import { Volume2, VolumeX } from "lucide-react";
import { PresenterFooterButton } from "./presenter-footer-button";

export function AiyoPresenterFooter({
  inLobby,
  ended,
  endLabel,
  backLabel,
  muted,
  onEnd,
  onStop,
  onReset,
  onReport,
  reportLabel,
  onToggleSound,
  onBack,
}: {
  inLobby: boolean;
  ended: boolean;
  endLabel: string;
  backLabel: string;
  muted: boolean;
  onEnd: () => void;
  onStop: () => void;
  onReset?: () => void;
  onReport?: () => void;
  reportLabel?: string;
  onToggleSound: () => void;
  onBack: () => void;
}) {
  return (
    <footer
      className={`flex shrink-0 flex-wrap items-center gap-2 border-t px-4 py-2 ${
        inLobby
          ? "border-white/10 bg-[#0a0910]"
          : "border-[var(--as-line)] bg-white"
      }`}
    >
      <span
        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--as-pink-soft)] px-3 py-1 text-xs font-bold text-[var(--as-pink)]"
        data-testid="aiyoquiz-presenting-status"
      >
        <span className="size-2 animate-pulse rounded-full bg-[var(--as-pink)]" />
        Presenting
      </span>
      {ended && onReport ? (
        <button
          type="button"
          data-testid="aiyoquiz-view-report"
          onClick={onReport}
          className="min-h-10 rounded-lg bg-[var(--as-pink)] px-4 text-sm font-bold text-white hover:bg-[#e62068]"
        >
          {reportLabel ?? "Report"}
        </button>
      ) : null}
      {!ended ? (
        <PresenterFooterButton dark={inLobby} onClick={onEnd}>
          {endLabel}
        </PresenterFooterButton>
      ) : null}
      <PresenterFooterButton
        dark={inLobby}
        testId="aiyoquiz-stop-presenting"
        onClick={onStop}
      >
        Stop presenting
      </PresenterFooterButton>
      {onReset ? (
        <PresenterFooterButton
          dark={inLobby}
          testId="aiyoquiz-reset"
          onClick={onReset}
        >
          Reset
        </PresenterFooterButton>
      ) : null}
      <button
        type="button"
        data-testid="aiyoquiz-sound-toggle"
        className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold ${
          inLobby ? "text-white/65 hover:text-white" : "text-[var(--as-ink)]"
        }`}
        aria-pressed={!muted}
        onClick={onToggleSound}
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
        className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${
          inLobby
            ? "text-white/45 hover:text-white/80"
            : "text-[var(--as-muted)]"
        }`}
        onClick={onBack}
      >
        {backLabel}
      </button>
    </footer>
  );
}
