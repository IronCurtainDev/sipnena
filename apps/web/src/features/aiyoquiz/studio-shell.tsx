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
      <header className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-[var(--as-line)] bg-white px-4 py-3 sm:px-6 xl:px-8">
        <div className="flex items-center gap-4">
          <AiyoMark />
          <span className="hidden h-5 w-px bg-[var(--as-line)] sm:block" />
          <span className="hidden text-xs font-semibold tracking-wide text-[var(--as-muted)] uppercase sm:inline">
            Studio
          </span>
        </div>
        <Link
          to="/teacher"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--as-line)] bg-white px-3.5 text-sm font-semibold text-[var(--as-ink)] transition-colors hover:bg-[var(--as-track)]"
        >
          <ArrowLeft className="size-4 text-[var(--as-muted)]" aria-hidden />
          {copy.teacherHome}
        </Link>
      </header>
      <main className="w-full flex-1 px-4 py-6 sm:px-6 xl:px-8">
        {children}
      </main>
    </div>
  );
}
