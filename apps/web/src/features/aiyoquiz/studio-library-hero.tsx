import { FileJson, Plus, RefreshCw, Sparkles } from "lucide-react";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";

type StudioCounts = {
  all: number;
  ready: number;
  draft: number;
  presenting: number;
};

type AiyoStudioHeroProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  counts: StudioCounts;
  refreshing?: boolean;
  onRefresh?: () => void;
  onCreate: () => void;
  onImportJson: () => void;
};

function Stat({
  value,
  label,
  tone = "default",
  testId,
}: {
  value: number;
  label: string;
  tone?: "default" | "ready" | "draft" | "live";
  testId?: string;
}) {
  const tones = {
    default: "border-white/10 bg-white/[0.06] text-white",
    ready: "border-emerald-300/20 bg-emerald-300/10 text-emerald-100",
    draft: "border-amber-300/20 bg-amber-300/10 text-amber-100",
    live: "border-[var(--as-pink)]/40 bg-[var(--as-pink)]/20 text-[var(--as-pink-soft)]",
  } as const;
  const labelTones = {
    default: "text-white/60",
    ready: "text-emerald-100/70",
    draft: "text-amber-100/70",
    live: "text-[var(--as-pink-soft)]/80",
  } as const;

  return (
    <div
      data-testid={testId}
      className={`inline-flex items-baseline gap-2 rounded-xl border px-3 py-2 ${tones[tone]}`}
    >
      <span className="text-lg leading-none font-black">{value}</span>
      <span className={`text-xs font-semibold ${labelTones[tone]}`}>
        {label}
      </span>
    </div>
  );
}

export function AiyoStudioHero({
  copy,
  studio,
  counts,
  refreshing,
  onRefresh,
  onCreate,
  onImportJson,
}: AiyoStudioHeroProps) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-[#17151a] p-5 text-white shadow-[0_24px_50px_-30px_rgba(26,26,26,0.75)] sm:p-7 lg:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_8%_0%,rgba(255,45,120,0.38),transparent_42%),radial-gradient(circle_at_100%_100%,rgba(76,201,240,0.12),transparent_45%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 -right-24 size-72 rounded-full border-[36px] border-white/[0.04]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-36 left-1/3 size-64 rounded-full bg-[var(--as-pink)]/20 blur-3xl"
      />

      <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold tracking-[0.18em] uppercase">
            <Sparkles className="size-3.5" aria-hidden />
            AiyoSlide Studio
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
            {copy.library}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
            {copy.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Stat value={counts.all} label="Quizzes" />
            <Stat value={counts.ready} label="Ready" tone="ready" />
            <Stat value={counts.draft} label="Drafts" tone="draft" />
            {counts.presenting > 0 ? (
              <Stat
                value={counts.presenting}
                label={studio.presenting}
                tone="live"
                testId="aiyoquiz-library-presenting-count"
              />
            ) : null}
          </div>
        </div>

        <div className="grid w-full grid-cols-[1fr_auto] gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          {onRefresh && counts.all > 0 ? (
            <button
              type="button"
              disabled={refreshing}
              data-testid="aiyoquiz-refresh"
              aria-label={studio.refreshLive}
              title={studio.refreshLive}
              className="order-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white transition-colors hover:bg-white/15 disabled:opacity-60 sm:order-1"
              onClick={onRefresh}
            >
              <RefreshCw
                className={`size-4 text-white/70 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden
              />
              <span className="hidden sm:inline">{studio.refreshLive}</span>
            </button>
          ) : null}
          <button
            type="button"
            data-testid="aiyoquiz-import-json"
            className="order-3 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 text-sm font-bold text-white transition-colors hover:bg-white/15 sm:order-2"
            onClick={onImportJson}
          >
            <FileJson
              className="size-4 text-[var(--as-pink-soft)]"
              aria-hidden
            />
            {copy.importJson}
          </button>
          <button
            type="button"
            data-testid="aiyoquiz-create"
            className="order-1 col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--as-pink)] px-5 text-sm font-bold text-white shadow-[0_14px_28px_-14px_rgba(255,45,120,0.95)] transition-transform hover:bg-[#e62068] active:scale-[0.98] sm:order-3 sm:col-span-1"
            onClick={onCreate}
          >
            <Plus className="size-4" aria-hidden />
            {copy.create}
          </button>
        </div>
      </div>
    </section>
  );
}
