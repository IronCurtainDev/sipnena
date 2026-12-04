import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AiyoMark } from "./aiyo-mark";
import type { AiyoCopy } from "./strings";

export function AiyoStudioShell({
  copy,
  children,
}: {
  copy: AiyoCopy;
  children: ReactNode;
}) {
  return (
    <div className="aiyo-slide flex min-h-svh w-full flex-col bg-[var(--as-stage)] text-[var(--as-ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--as-line)]/80 bg-white/85 backdrop-blur-md">
        <div className="flex w-full items-center justify-between gap-3 px-4 py-3 sm:px-6 xl:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <AiyoMark />
            <span className="hidden h-5 w-px bg-[var(--as-line)] sm:block" />
            <span className="hidden text-xs font-bold tracking-[0.18em] text-[var(--as-muted)] uppercase sm:inline">
              Studio
            </span>
          </div>
          <Link
            to="/teacher"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-white px-3.5 text-sm font-semibold whitespace-nowrap text-[var(--as-ink)] shadow-xs transition-colors hover:border-[var(--as-pink)]/30 hover:bg-[var(--as-pink-soft)]/20"
          >
            <ArrowLeft className="size-4 text-[var(--as-muted)]" aria-hidden />
            {copy.teacherHome}
          </Link>
        </div>
      </header>
      <main className="w-full flex-1 px-4 py-5 sm:px-6 sm:py-7 xl:px-8">
        {children}
      </main>
    </div>
  );
}
