import { FileJson, Plus, Sparkles } from "lucide-react";
import type { AiyoCopy } from "./strings";

export function AiyoLibraryEmpty({
  copy,
  onCreate,
  onImportJson,
}: {
  copy: AiyoCopy;
  onCreate: () => void;
  onImportJson: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-dashed border-[var(--as-pink)]/25 bg-white p-8 text-center shadow-[0_1px_2px_rgba(26,26,26,0.04)] sm:p-12">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 size-64 -translate-x-1/2 rounded-full bg-[var(--as-pink-soft)]/50 blur-3xl"
      />
      <div className="relative">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[var(--as-pink-soft)]/60 text-[var(--as-pink)] ring-1 ring-[var(--as-pink)]/10">
          <Sparkles className="size-7" aria-hidden />
        </span>
        <p className="mx-auto mt-5 max-w-md text-lg font-semibold text-[var(--as-ink)]">
          {copy.empty}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--as-pink)] px-5 text-sm font-bold text-white shadow-[0_14px_28px_-14px_rgba(255,45,120,0.95)] transition-transform hover:bg-[#e62068] active:scale-[0.98]"
          >
            <Plus className="size-4" aria-hidden />
            {copy.create}
          </button>
          <button
            type="button"
            onClick={onImportJson}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--as-line)] bg-white px-5 text-sm font-bold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)]"
          >
            <FileJson className="size-4 text-[var(--as-pink)]" aria-hidden />
            {copy.importJson}
          </button>
        </div>
      </div>
    </div>
  );
}
