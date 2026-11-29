import { Sparkles } from "lucide-react";

export function AiyoFastIntro({ prompt }: { prompt: string }) {
  return (
    <div
      className="aiyo-phase-in flex flex-1 flex-col items-center justify-center px-6 text-center"
      data-testid="aiyoquiz-fast-intro"
    >
      <div className="aiyo-celebrate-bounce mb-6 flex size-16 items-center justify-center rounded-full bg-[var(--as-pink-soft)] text-[var(--as-pink)]">
        <Sparkles className="size-8" aria-hidden />
      </div>
      <h2 className="aiyo-word-in max-w-5xl text-4xl font-bold leading-tight text-[var(--as-ink)] sm:text-5xl">
        {prompt}
      </h2>
      <div className="mt-10 flex items-center gap-2.5" aria-hidden>
        <span className="aiyo-bounce-dot size-3 rounded-full bg-[var(--as-pink)]" />
        <span
          className="aiyo-bounce-dot size-3 rounded-full bg-[var(--as-gold)]"
          style={{ animationDelay: "160ms" }}
        />
        <span
          className="aiyo-bounce-dot size-3 rounded-full bg-[var(--as-blue)]"
          style={{ animationDelay: "320ms" }}
        />
      </div>
      <div
        className="mt-6 h-2 w-64 overflow-hidden rounded-full bg-[var(--as-track)] sm:w-80"
        aria-hidden
      >
        <div className="aiyo-loading-bar h-full w-full origin-left rounded-full bg-[var(--as-pink)]" />
      </div>
    </div>
  );
}
